import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  analyzePage,
  attrValue,
  decodeEntities,
  extractButtons,
  extractComponents,
  extractForms,
  extractHeadings,
  extractLinks,
  extractMeta,
  extractNavigation,
  extractTables,
  isInternal,
  normalizeUrl,
  textContent,
} from "../src/convex/discovery.ts";

/* ------------------------------------------------------------------ */
/* URL handling (FR-005)                                               */
/* ------------------------------------------------------------------ */

describe("normalizeUrl — duplicate detection", () => {
  it("strips fragments", () => {
    assert.equal(normalizeUrl("https://Example.com/a#section"), "https://example.com/a");
  });

  it("lowercases the host but keeps the path casing", () => {
    assert.equal(normalizeUrl("HTTPS://EXAMPLE.com/About"), "https://example.com/About");
  });

  it("resolves relative URLs against a base", () => {
    assert.equal(normalizeUrl("/pricing", "https://example.com/"), "https://example.com/pricing");
  });

  it("normalizes duplicate forms of the same page to one URL", () => {
    const a = normalizeUrl("https://example.com/a/");
    const b = normalizeUrl("https://example.com/a#top");
    assert.equal(a, "https://example.com/a/");
    assert.equal(b, "https://example.com/a");
  });

  it("returns null for invalid URLs", () => {
    assert.equal(normalizeUrl("not a url"), null);
  });
});

describe("isInternal", () => {
  const origin = "https://example.com";
  it("accepts same-origin links", () => {
    assert.equal(isInternal("https://example.com/about", origin), true);
  });
  it("rejects cross-origin links", () => {
    assert.equal(isInternal("https://other.com/about", origin), false);
  });
  it("rejects malformed hrefs", () => {
    assert.equal(isInternal("::bad::", origin), false);
  });
});

/* ------------------------------------------------------------------ */
/* HTML helpers                                                       */
/* ------------------------------------------------------------------ */

describe("decodeEntities / attrValue / textContent", () => {
  it("decodes common HTML entities", () => {
    assert.equal(decodeEntities("Tom &amp; Jerry &lt;3 &quot;q&quot; &#39;apos&#39;"), "Tom & Jerry <3 \"q\" 'apos'");
  });

  it("reads attribute values in any quoting style", () => {
    assert.equal(attrValue('<a href="/x" id="main">', "href"), "/x");
    assert.equal(attrValue("<a href='/y'>", "href"), "/y");
    assert.equal(attrValue("<a data-x=42>", "data-x"), "42");
    assert.equal(attrValue("<a>", "href"), null);
  });

  it("flattens element text content", () => {
    assert.equal(textContent("<b>Hello</b> <i>World</i>"), "Hello World");
    assert.equal(textContent("  &nbsp;  padded  "), "padded");
  });
});

/* ------------------------------------------------------------------ */
/* Metadata (FR-007)                                                   */
/* ------------------------------------------------------------------ */

describe("extractMeta", () => {
  const html = `<!doctype html><html lang="en"><head>
    <meta charset="utf-8">
    <title>  Acme &amp; Co — Store  </title>
    <meta name="description" content="The best store">
    <meta property="og:title" content="Acme">
    <meta name="viewport" content="width=device-width">
  </head><body></body></html>`;

  it("extracts title, language and charset", () => {
    const meta = extractMeta(html);
    assert.equal(meta.title, "Acme & Co — Store");
    assert.equal(meta.language, "en");
    assert.equal(meta.charset, "utf-8");
  });

  it("extracts meta name and property tags", () => {
    const meta = extractMeta(html);
    assert.equal(meta.description, "The best store");
    assert.equal(meta["og:title"], "Acme");
    assert.equal(meta.viewport, "width=device-width");
  });
});

/* ------------------------------------------------------------------ */
/* Links (FR-004)                                                      */
/* ------------------------------------------------------------------ */

describe("extractLinks", () => {
  const html = `<a href="/home">Home</a>
    <a href="https://example.com/about">About <b>Us</b></a>
    <a href="https://other.com/x">External</a>
    <a href="#fragment">Anchor only</a>`;

  it("collects hrefs and visible text", () => {
    const links = extractLinks(html, "https://example.com/");
    assert.equal(links.length, 4);
    assert.deepEqual(links[0], { href: "https://example.com/home", text: "Home" });
    assert.equal(links[1].text, "About Us");
    assert.equal(links[2].href, "https://other.com/x");
  });
});

/* ------------------------------------------------------------------ */
/* Components (FR-008)                                                 */
/* ------------------------------------------------------------------ */

describe("extractComponents", () => {
  const html = `<button>Buy</button><button aria-label="Close">×</button>
    <input type="text"><input type="checkbox"><input type="date">
    <textarea></textarea><select><option>a</option></select>
    <table><tr><td>x</td></tr></table><img src="a.png">
    <div class="modal-tooltip"><nav>Nav</nav><header>H</header><footer>F</footer>`;

  it("counts basic components", () => {
    const c = extractComponents(html);
    assert.equal(c.buttons, 2);
    assert.equal(c.inputs, 3);
    assert.equal(c.textareas, 1);
    assert.equal(c.selects, 1);
    assert.equal(c.tables, 1);
    assert.equal(c.images, 1);
    assert.equal(c.navs, 1);
    assert.equal(c.headers, 1);
    assert.equal(c.footers, 1);
  });

  it("classifies input types", () => {
    const c = extractComponents(html);
    assert.ok(c.inputTypes.includes("checkbox"));
    assert.ok(c.inputTypes.includes("date"));
    assert.equal(c.checkboxes, 1);
    assert.equal(c.datePickers, 1);
    assert.equal(c.modals, 1);
    assert.equal(c.tooltips, 1);
  });
});

/* ------------------------------------------------------------------ */
/* Forms (FR-009)                                                      */
/* ------------------------------------------------------------------ */

describe("extractForms", () => {
  const html = `<form action="/login" method="POST">
      <input type="email" required>
      <input type="password" minlength="8" pattern="[A-Za-z]+">
      <label for="email">Email</label>
    </form>`;

  it("extracts action, method, fields and validation", () => {
    const forms = extractForms(html);
    assert.equal(forms.length, 1);
    const f = forms[0] as Record<string, unknown>;
    assert.equal(f.action, "/login");
    assert.equal(f.method, "post");
    assert.equal(f.fields, 2);
    assert.equal(f.requiredFields, 1);
    assert.equal(f.hasValidation, true);
    assert.equal(f.hasLabels, true);
  });
});

/* ------------------------------------------------------------------ */
/* Buttons (FR-010)                                                    */
/* ------------------------------------------------------------------ */

describe("extractButtons", () => {
  const html = `<button type="submit" id="save" aria-label="Save changes">Save</button>
    <button disabled class="icon-btn" aria-label="Close">×</button>`;

  it("extracts button attributes and states", () => {
    const buttons = extractButtons(html);
    assert.equal(buttons.length, 2);
    const save = buttons[0] as Record<string, unknown>;
    assert.equal(save.type, "submit");
    assert.equal(save.id, "save");
    assert.equal(save.ariaLabel, "Save changes");
    assert.equal(save.disabled, false);
    const close = buttons[1] as Record<string, unknown>;
    assert.equal(close.disabled, true);
    assert.equal(close.iconOnly, true);
  });
});

/* ------------------------------------------------------------------ */
/* Tables (FR-011)                                                     */
/* ------------------------------------------------------------------ */

describe("extractTables", () => {
  const html = `<table data-sort><thead><tr><th>Name</th><th>Age</th></tr></thead>
    <tbody><tr><td>Ann</td><td>30</td></tr><tr><td>Bob</td><td>25</td></tr></tbody></table>`;

  it("extracts headers, rows and sortability", () => {
    const tables = extractTables(html);
    assert.equal(tables.length, 1);
    const t = tables[0] as Record<string, unknown>;
    assert.equal(t.headerCells, 2);
    assert.equal(t.rows, 3);
    assert.equal(t.sortable, true);
  });
});

/* ------------------------------------------------------------------ */
/* Navigation (FR-012)                                                 */
/* ------------------------------------------------------------------ */

describe("extractNavigation", () => {
  const html = `<nav aria-label="Main"><a href="/pricing">Pricing</a><a href="/docs">Docs</a></nav>
    <footer><a href="/about">About</a></footer>
    <nav aria-label="breadcrumb"><a href="/">Home</a></nav>`;

  it("groups links by section and detects breadcrumbs", () => {
    const nav = extractNavigation(html, "https://example.com/");
    const sections = nav.sections as { section: string; links: { href: string }[] }[];
    assert.ok(sections.some((s) => s.section === "nav" && s.links.length === 3));
    assert.ok(sections.some((s) => s.section === "footer" && s.links.length === 1));
    assert.equal(nav.breadcrumb, true);
  });
});

/* ------------------------------------------------------------------ */
/* Headings                                                            */
/* ------------------------------------------------------------------ */

describe("extractHeadings", () => {
  const html = `<h1>Welcome</h1><h2>Section</h2><h2>Another</h2><h3>Sub</h3>`;

  it("counts heading levels and captures the h1", () => {
    const h = extractHeadings(html);
    assert.equal(h.h1, 1);
    assert.equal(h.h2, 2);
    assert.equal(h.h3, 1);
    assert.equal(h.headline, "Welcome");
  });
});

/* ------------------------------------------------------------------ */
/* analyzePage — combined pipeline                                     */
/* ------------------------------------------------------------------ */

describe("analyzePage", () => {
  const html = `<html lang="en"><head><title>Store</title></head><body>
    <h1>Store</h1>
    <nav><a href="/checkout">Checkout</a></nav>
    <form action="/buy" method="post"><input type="text" required></form>
    <button>Buy now</button>
    <a href="/cart">Cart</a><a href="https://cdn.example.com/img.png">img</a>
  </body></html>`;

  it("produces a complete page record", () => {
    const page = analyzePage("https://example.com/", html, 200, "https://example.com") as {
      title: string;
      status: number;
      meta: Record<string, string>;
      components: Record<string, unknown>;
      forms: unknown[];
      buttons: unknown[];
      navigation: { sections: unknown[] };
      headings: { h1: number };
      links: { href: string }[];
    };
    assert.equal(page.title, "Store");
    assert.equal(page.status, 200);
    assert.equal(page.meta.language, "en");
    assert.equal(page.components.buttons, 1);
    assert.equal(page.forms.length, 1);
    assert.equal(page.buttons.length, 1);
    assert.ok(page.navigation.sections.length > 0);
    assert.equal(page.headings.h1, 1);
    assert.ok(page.links.some((l) => l.href === "https://example.com/cart"));
    assert.ok(page.links.some((l) => l.href === "https://cdn.example.com/img.png"));
  });
});
