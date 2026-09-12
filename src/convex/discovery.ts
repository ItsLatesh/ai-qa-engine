/*
 * JantleQA.ai — Phase 1 Discovery Engine · pure parsing helpers.
 *
 * This module contains NO Convex or runtime dependencies so every function
 * can be unit-tested in isolation (ADR-015). The crawl action in crawl.ts
 * is a thin orchestration layer over these deterministic extractors.
 */

/* ------------------------------------------------------------------ */
/* URL handling (FR-005 duplicate detection)                           */
/* ------------------------------------------------------------------ */

/** Normalize a URL: resolve relative, strip fragment, lowercase host. */
export function normalizeUrl(raw: string, base?: string): string | null {
  try {
    const u = new URL(raw, base);
    u.hash = "";
    u.host = u.host.toLowerCase();
    return u.href;
  } catch {
    return null;
  }
}

/** True when the link stays inside the crawl origin. */
export function isInternal(href: string, origin: string): boolean {
  try {
    return new URL(href).origin === origin;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* HTML helpers                                                       */
/* ------------------------------------------------------------------ */

export function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

export function attrValue(tag: string, name: string): string | null {
  const re = new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = tag.match(re);
  if (!m) return null;
  const val = m[1] ?? m[2] ?? m[3] ?? "";
  return decodeEntities(val);
}

export function textContent(inner: string): string {
  return decodeEntities(
    inner
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

/* ------------------------------------------------------------------ */
/* Extractors                                                          */
/* ------------------------------------------------------------------ */

/** Collect <a> links with their visible text. */
export function extractLinks(html: string, base: string) {
  const links: { href: string; text: string }[] = [];
  const re = /<a\b[^>]*href\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && links.length < 300) {
    const href = normalizeUrl(m[2], base);
    if (!href) continue;
    const text = textContent(m[3]).slice(0, 80);
    links.push({ href, text });
  }
  return links;
}

/** Pull metadata per FR-007: title, description, canonical, OG, etc. */
export function extractMeta(html: string) {
  const meta: Record<string, string> = {};
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (title) meta.title = textContent(title[1]).slice(0, 200);
  const lang = html.match(/<html[^>]*lang\s*=\s*["']([^"']*)["']/i);
  if (lang) meta.language = lang[1];
  const charset = html.match(/charset\s*=\s*["']?([\w-]+)/i);
  if (charset) meta.charset = charset[1];

  const metaRe = /<meta\b[^>]*>/gi;
  let mm: RegExpExecArray | null;
  while ((mm = metaRe.exec(html))) {
    const tag = mm[0];
    const key = attrValue(tag, "name") ?? attrValue(tag, "property") ?? attrValue(tag, "http-equiv");
    const content = attrValue(tag, "content");
    if (key && content !== null && !(key in meta)) meta[key] = content.slice(0, 400);
  }
  return meta;
}

/**
 * True when a class attribute contains the given token, honoring compound
 * class names like `modal-tooltip` (both `modal` and `tooltip` match).
 *
 * Class values are tokenized on whitespace, hyphens and underscores, so
 * boundary characters inside the attribute (`"`, `'`, `=`) never mask a
 * match the way a pure boundary-regex would.
 */
function hasClassToken(classes: string, kw: string): boolean {
  const attrRe = /class\s*=\s*["'][^"']*["']/gi;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(classes))) {
    const inner = m[0].replace(/^class\s*=\s*["']/, "").replace(/["']$/, "");
    if (inner.split(/[\s_-]+/).some((t) => t.toLowerCase() === kw.toLowerCase())) {
      return true;
    }
  }
  return false;
}

/** Count / classify UI components per FR-008. */
export function extractComponents(html: string) {
  const classes = (html.match(/class\s*=\s*["'][^"']*["']/gi) ?? []).join(" ");

  const inputs = html.match(/<input\b[^>]*>/gi) ?? [];
  const inputTypes = new Set<string>();
  for (const tag of inputs) {
    const t = (attrValue(tag, "type") ?? "text").toLowerCase();
    inputTypes.add(t);
  }

  return {
    buttons: (html.match(/<button\b/gi) ?? []).length,
    inputs: inputs.length,
    inputTypes: [...inputTypes],
    textareas: (html.match(/<textarea\b/gi) ?? []).length,
    selects: (html.match(/<select\b/gi) ?? []).length,
    checkboxes: hasClassToken(classes, "checkbox") || inputTypes.has("checkbox") ? 1 : 0,
    radios: inputTypes.has("radio") ? 1 : 0,
    tables: (html.match(/<table\b/gi) ?? []).length,
    images: (html.match(/<img\b/gi) ?? []).length,
    videos: (html.match(/<video\b/gi) ?? []).length,
    iframes: (html.match(/<iframe\b/gi) ?? []).length,
    navs: (html.match(/<nav\b/gi) ?? []).length,
    headers: (html.match(/<header\b/gi) ?? []).length,
    footers: (html.match(/<footer\b/gi) ?? []).length,
    sidebars: (html.match(/<(aside|nav)\b/gi) ?? []).length,
    tabs: hasClassToken(classes, "tab") ? 1 : 0,
    accordions: hasClassToken(classes, "accordion") ? 1 : 0,
    modals: hasClassToken(classes, "modal") || hasClassToken(classes, "dialog") ? 1 : 0,
    tooltips: hasClassToken(classes, "tooltip") ? 1 : 0,
    notifications: hasClassToken(classes, "toast") || hasClassToken(classes, "notification") ? 1 : 0,
    pagination: hasClassToken(classes, "pagination") || hasClassToken(classes, "pager") ? 1 : 0,
    search: hasClassToken(classes, "search") || inputTypes.has("search") ? 1 : 0,
    fileUpload: inputTypes.has("file") ? 1 : 0,
    datePickers: inputTypes.has("date") || hasClassToken(classes, "datepicker") ? 1 : 0,
    customComponents: hasClassToken(classes, "component") ? 1 : 0,
    shadowDom: html.includes("shadowroot") || hasClassToken(classes, "shadow") ? 1 : 0,
  };
}

/** Extract form detail per FR-009 (incl. field names for automation). */
export function extractForms(html: string) {
  const forms: Record<string, unknown>[] = [];
  const re = /<form\b[^>]*>([\s\S]*?)<\/form>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && forms.length < 40) {
    const tag = m[0];
    const body = m[1];
    const fieldTags = [...body.matchAll(/<(input|select|textarea)\b[^>]*>/gi)];
    const fields = fieldTags.length;
    const required = (body.match(/\brequired\b/gi) ?? []).length;
    const fieldNames = [
      ...new Set(
        fieldTags
          .map((t) => (t[0] !== undefined ? attrValue(t[0], "name") : null))
          .filter((n): n is string => Boolean(n))
          .slice(0, 25),
      ),
    ];
    forms.push({
      action: attrValue(tag, "action") ?? null,
      method: (attrValue(tag, "method") ?? "get").toLowerCase(),
      fields,
      requiredFields: required,
      fieldNames,
      hasValidation: body.includes("pattern") || body.includes("minlength"),
      hasLabels: (body.match(/<label\b/gi) ?? []).length > 0,
    });
  }
  return forms;
}

/** Extract table detail per FR-011. */
export function extractTables(html: string) {
  const tables: Record<string, unknown>[] = [];
  const re = /<table\b[^>]*>([\s\S]*?)<\/table>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && tables.length < 40) {
    const tag = m[0];
    const body = m[1];
    const headers = body.match(/<th\b/gi) ?? [];
    const sortableHint = /aria-sort|data-sort|class="[^"]*sort/i.test(tag + body);
    tables.push({
      headerCells: headers.length,
      rows: (body.match(/<tr\b/gi) ?? []).length,
      sortable: sortableHint,
      filterable: /<input[^>]*>/.test(body) && (body.match(/<tr\b/gi) ?? []).length > 2,
    });
  }
  return tables;
}

/** Extract buttons per FR-010. */
export function extractButtons(html: string) {
  const buttons: Record<string, unknown>[] = [];
  const re = /<button\b[^>]*>([\s\S]*?)<\/button>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && buttons.length < 60) {
    const tag = m[0];
    const text = textContent(m[1]).slice(0, 60);
    buttons.push({
      text: text || null,
      type: attrValue(tag, "type") ?? "submit",
      id: attrValue(tag, "id") ?? null,
      class: attrValue(tag, "class") ?? null,
      role: attrValue(tag, "role") ?? null,
      ariaLabel: attrValue(tag, "aria-label") ?? null,
      disabled: /\bdisabled\b/.test(tag),
      iconOnly: !/\w/.test(text),
    });
  }
  return buttons;
}

/** Extract navigation structure per FR-012. */
export function extractNavigation(html: string, base: string) {
  // One section per type, aggregating every matching element — a nav graph
  // wants "nav" to mean the whole navigation, not each <nav> element.
  const sectionTypes = ["nav", "header", "footer", "aside"] as const;
  const linksBySection: Record<(typeof sectionTypes)[number], { href: string; text: string }[]> = {
    nav: [],
    header: [],
    footer: [],
    aside: [],
  };
  for (const section of sectionTypes) {
    const re = new RegExp(`<${section}\\b[^>]*>([\\s\\S]*?)<\\/${section}>`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) && linksBySection[section].length < 25) {
      linksBySection[section].push(...extractLinks(m[1], base));
    }
    linksBySection[section] = linksBySection[section].slice(0, 25);
  }
  const sections = sectionTypes
    .filter((s) => linksBySection[s].length > 0)
    .map((s) => ({ section: s, links: linksBySection[s] }));
  const breadcrumb = html.match(/<nav[^>]*(?:aria-label=["']breadcrumb|class=["'][^"']*breadcrumb)[^>]*>/i);
  return { sections, breadcrumb: Boolean(breadcrumb) };
}

/** Headings + semantic page structure. */
export function extractHeadings(html: string) {
  const h = { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 };
  for (const key of Object.keys(h) as (keyof typeof h)[]) {
    h[key] = (html.match(new RegExp(`<${key}\\b`, "gi")) ?? []).length;
  }
  const firstH1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  return { ...h, headline: firstH1 ? textContent(firstH1[1]).slice(0, 120) : null };
}

/** Combine every extractor into one page analysis record. */
export function analyzePage(
  url: string,
  html: string,
  status: number,
  origin: string,
): Record<string, unknown> {
  const meta = extractMeta(html);
  const links = extractLinks(html, url);
  return {
    url,
    depth: 0, // set by the queue job
    title: meta.title ?? null,
    status,
    meta,
    components: extractComponents(html),
    forms: extractForms(html),
    buttons: extractButtons(html),
    tables: extractTables(html),
    navigation: extractNavigation(html, url),
    headings: extractHeadings(html),
    links,
  };
}
