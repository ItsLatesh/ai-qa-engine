/*
 * JantleQA.ai — Firecrawl-style Markdown conversion (pure, no imports).
 *
 * Mirrors the Firecrawl responsibility from the crawler integration plan:
 * HTML in → clean, LLM-friendly structured Markdown out (headings, links,
 * code blocks, tables, images, lists). Zero runtime dependencies so the
 * module can be unit-tested in isolation (ADR-015) and runs inside the
 * Convex action runtime.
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

function strip(s: string): string {
  return s.replace(/<[^>]+>/g, " ");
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

function tableToMd(tbody: string): string {
  const rows = [...tbody.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => m[1]);
  if (rows.length === 0) return "";
  const cells = (row: string): string[] =>
    [...row.matchAll(/<(t[hd])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) =>
      decode(strip(m[2])).replace(/\|/g, "\\|").replace(/\s+/g, " ").trim(),
    );
  const header = cells(rows[0]);
  const lines = [
    `| ${header.join(" | ")} |`,
    `| ${header.map(() => "---").join(" | ")} |`,
  ];
  for (const row of rows.slice(1)) {
    const c = cells(row);
    if (c.length === 0) continue;
    lines.push(`| ${c.join(" | ")} |`);
  }
  return `\n${lines.join("\n")}\n`;
}

/**
 * Convert an HTML document into structured Markdown.
 *
 * - `<pre>` / `<code>` → fenced / inline code
 * - `<h1>`–`<h6>` → `#`–`######`
 * - `<a>` → `[text](absolute-href)` (resolved against `base`)
 * - `<img>` → `![alt](src)` (resolved against `base`)
 * - `<table>` → GitHub-flavored Markdown tables
 * - `<ul>`/`<ol>` → lists, `<blockquote>` → quotes, `<hr>` → `---`
 * - scripts, styles, SVGs, templates and comments are dropped
 */
export function htmlToMarkdown(html: string, base?: string): string {
  let out = html;

  // 1. Drop non-content subtrees + comments.
  out = out.replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1>/gi, " ");
  out = out.replace(/<!--[\s\S]*?-->/g, "");

  // 2. Code blocks, then inline code.
  out = out.replace(
    /<pre\b[^>]*>([\s\S]*?)<\/pre>/gi,
    (_m, body: string) => `\n\`\`\`\n${decode(strip(body)).trim()}\n\`\`\`\n`,
  );
  out = out.replace(
    /<code\b[^>]*>([\s\S]*?)<\/code>/gi,
    (_m, c: string) => `\`${decode(strip(c)).trim()}\``,
  );

  // 3. Headings.
  out = out.replace(
    /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi,
    (_m, n: string, inner: string) => `\n${"#".repeat(Number(n))} ${decode(strip(inner)).trim()}\n`,
  );

  // 4. Images.
  out = out.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = attr(tag, "src") ?? "";
    const alt = attr(tag, "alt") ?? "";
    const url = resolve(src, base) ?? src;
    return `![${alt || src}](${url})`;
  });

  // 5. Links (after images so linked images nest correctly).
  out = out.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_m, attrs: string, inner: string) => {
    const href = attr(attrs, "href");
    const text = decode(strip(inner)).replace(/\s+/g, " ").trim();
    if (!href) return text || "";
    const url = resolve(href, base) ?? href;
    return `[${text || href}](${url})`;
  });

  // 6. Inline emphasis.
  out = out.replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, "**$2**");
  out = out.replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, "*$2*");

  // 7. Blockquotes.
  out = out.replace(
    /<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi,
    (_m, b: string) => `\n> ${decode(strip(b)).replace(/\n/g, "\n> ").trim()}\n`,
  );

  // 8. Tables → GFM.
  out = out.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_m, tb: string) => tableToMd(tb));

  // 9. Lists.
  out = out.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_m, it: string) => `- ${decode(strip(it)).trim()}\n`);
  out = out.replace(/<(ul|ol)\b[^>]*>/gi, "\n").replace(/<\/(ul|ol)>/gi, "\n");

  // 10. Structural blocks.
  out = out.replace(/<hr\b[^>]*\/?>/gi, "\n---\n");
  out = out.replace(/<(p|div|section|article|main|header|footer|nav|aside)\b[^>]*>/gi, "\n");
  out = out.replace(/<\/(p|div|section|article|main|header|footer|nav|aside)>/gi, "\n");
  out = out.replace(/<br\b[^>]*\/?>/gi, "\n");

  // 11. Final cleanup: strip any remaining tags, decode, normalize lines.
  out = decode(out.replace(/<[^>]+>/g, " "));
  out = out
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return out;
}
