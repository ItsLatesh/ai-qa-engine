/*
 * JantleQA.ai — content quality analysis (pure, no imports).
 *
 * Crawl4AI-style responsibilities implemented deterministically: image
 * inventory, code-block extraction, SEO validation and duplicate-content
 * fingerprints. Zero runtime dependencies so this module is unit-testable
 * in isolation (ADR-015) and runs inside the Convex action runtime.
 */

function decode(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function attr(tag: string, name: string): string | null {
  const re = new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = tag.match(re);
  if (!m) return null;
  return decode(m[1] ?? m[2] ?? m[3] ?? "");
}

function resolve(href: string, base?: string): string | null {
  try {
    return new URL(href, base).href;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Images (Firecrawl responsibility: hero, icons, logos, screenshots)  */
/* ------------------------------------------------------------------ */

export type ImageKind = "hero" | "logo" | "icon" | "screenshot" | "content";

export interface ImageAsset {
  src: string;
  url: string;
  alt: string | null;
  kind: ImageKind;
  width: number | null;
  height: number | null;
}

/** Classify an image by filename / class / context heuristics. */
function classifyImage(tag: string, src: string, alt: string): ImageKind {
  const hay = `${tag} ${src} ${alt}`.toLowerCase();
  if (/\b(logo|brand|brandmark)\b/.test(hay) || /logo/i.test(src)) return "logo";
  if (/\b(hero|banner|cover)\b/.test(hay)) return "hero";
  if (/\b(screenshot|screen-?shot|preview)\b/.test(hay) || /(\.png|\.webp|\.jpg|\.jpeg)$/.test(src)) {
    if (/screenshot|preview|screen/i.test(hay)) return "screenshot";
  }
  if (/\b(icon|svg)\b/.test(hay) || /\.svg$/.test(src)) return "icon";
  return "content";
}

export function extractImages(html: string, base?: string): ImageAsset[] {
  const images: ImageAsset[] = [];
  const re = /<img\b[^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && images.length < 60) {
    const tag = m[0];
    const src = attr(tag, "src");
    if (!src) continue;
    const alt = attr(tag, "alt");
    const widthRaw = attr(tag, "width");
    const heightRaw = attr(tag, "height");
    images.push({
      src,
      url: resolve(src, base) ?? src,
      alt,
      kind: classifyImage(tag, src, alt ?? ""),
      width: widthRaw ? Number(widthRaw) || null : null,
      height: heightRaw ? Number(heightRaw) || null : null,
    });
  }
  return images;
}

/* ------------------------------------------------------------------ */
/* Code blocks (Firecrawl responsibility: API / SDK docs)              */
/* ------------------------------------------------------------------ */

export interface CodeBlock {
  language: string | null;
  code: string;
  inline: boolean;
}

export function extractCodeBlocks(html: string): CodeBlock[] {
  const blocks: CodeBlock[] = [];
  const re = /<(pre|code)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && blocks.length < 40) {
    const tagType = m[1].toLowerCase();
    const attrs = m[2];
    const body = m[3];
    let lang = /class\s*=\s*["'][^"']*(?:language|lang)[-"]([\w+-]+)/i.exec(attrs)?.[1] ?? null;
    // Real-world highlighter markup puts the language class on a nested
    // <code class="language-*"> inside a <pre> wrapper — propagate it.
    if (lang === null && tagType === "pre") {
      lang =
        /<(?:code|pre)\b[^>]*class\s*=\s*["'][^"']*(?:language|lang)[-"]([\w+-]+)/i.exec(body)?.[1] ??
        null;
    }
    blocks.push({
      language: lang,
      code: decode(body.replace(/<[^>]+>/g, "")).replace(/\s+$/g, "").slice(0, 1500),
      inline: tagType === "code" && !/[\r\n]/.test(body),
    });
  }
  return blocks;
}

/* ------------------------------------------------------------------ */
/* SEO validation (Crawl4AI responsibility: sitemap / structure checks) */
/* ------------------------------------------------------------------ */

export interface SeoReport {
  title: string | null;
  titleLength: number;
  description: string | null;
  descriptionLength: number;
  canonical: string | null;
  hasCanonical: boolean;
  h1Count: number;
  h1Snippet: string | null;
  missingAltImages: number;
  issues: string[];
  score: number; // 0–100
}

/** Local meta extraction (duplicated from discovery.ts to stay import-free). */
function localMeta(html: string): Record<string, string> {
  const meta: Record<string, string> = {};
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (title) meta.title = title[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
  const lang = html.match(/<html[^>]*lang\s*=\s*["']([^"']*)["']/i);
  if (lang) meta.language = lang[1];
  const charset = html.match(/charset\s*=\s*["']?([\w-]+)/i);
  if (charset) meta.charset = charset[1];
  const metaRe = /<meta\b[^>]*>/gi;
  let mm: RegExpExecArray | null;
  while ((mm = metaRe.exec(html))) {
    const tag = mm[0];
    const key = attr(tag, "name") ?? attr(tag, "property") ?? attr(tag, "http-equiv");
    const content = attr(tag, "content");
    if (key && content !== null && !(key in meta)) meta[key] = content.slice(0, 400);
  }
  // Canonical URLs live in <link rel="canonical" href="...">, not <meta>.
  const linkRe = /<link\b[^>]*>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = linkRe.exec(html))) {
    const rel = attr(lm[0], "rel");
    if (rel && rel.toLowerCase().includes("canonical") && !("canonical" in meta)) {
      const href = attr(lm[0], "href");
      if (href) meta.canonical = href.slice(0, 400);
    }
  }
  return meta;
}

export function validateSeo(html: string): SeoReport {
  const meta = localMeta(html);
  const title = meta.title ?? null;
  const titleLength = title ? [...title].length : 0;
  const description = meta.description ?? null;
  const descriptionLength = description ? [...description].length : 0;
  const canonical = meta.canonical ?? null;

  const h1Tags = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) ?? [];
  const h1Count = h1Tags.length;
  const firstH1 = h1Tags[0];
  const h1Snippet = firstH1
    ? firstH1.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120)
    : null;

  const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
  const missingAltImages = imgTags.filter((t) => !attr(t, "alt")).length;

  const issues: string[] = [];
  if (!title) issues.push("missing <title>");
  else if (titleLength < 15) issues.push("title too short (< 15 chars)");
  else if (titleLength > 70) issues.push("title too long (> 70 chars)");
  if (!description) issues.push("missing meta description");
  else if (descriptionLength < 50) issues.push("meta description too short (< 50 chars)");
  else if (descriptionLength > 160) issues.push("meta description too long (> 160 chars)");
  if (!canonical) issues.push("missing canonical URL");
  if (h1Count === 0) issues.push("missing H1");
  if (h1Count > 1) issues.push(`${h1Count} H1 tags (expected 1)`);
  if (missingAltImages > 0) issues.push(`${missingAltImages} image(s) missing alt text`);

  const score = Math.max(0, 100 - issues.length * 14);
  return {
    title,
    titleLength,
    description,
    descriptionLength,
    canonical,
    hasCanonical: Boolean(canonical),
    h1Count,
    h1Snippet,
    missingAltImages,
    issues,
    score,
  };
}

/* ------------------------------------------------------------------ */
/* Duplicate-content detection (Crawl4AI responsibility)               */
/* ------------------------------------------------------------------ */

export interface Fingerprint {
  hash: string;
  textLength: number;
}

/**
 * Stable content fingerprint: djb2 hash over normalized visible text.
 * Pages sharing a fingerprint are near-duplicates (SEO / crawl graph).
 */
export function contentFingerprint(html: string): Fingerprint {
  const text = html
    .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .slice(0, 8000);
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  }
  return { hash: h.toString(16), textLength: text.length };
}
