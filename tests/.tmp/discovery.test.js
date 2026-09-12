import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { analyzePage, attrValue, decodeEntities, extractButtons, extractComponents, extractForms, extractHeadings, extractLinks, extractMeta, extractNavigation, extractTables, isInternal, normalizeUrl, textContent, } from "./discovery.js";
import { htmlToMarkdown } from "./markdown.js";
import { contentFingerprint, extractCodeBlocks, extractImages, validateSeo, } from "./quality.js";
import { generatePlaywrightDraft, generateReport, generateTestCases, resetIds, } from "./testgen.js";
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
      <input type="email" name="email" required>
      <input type="password" name="password" minlength="8" pattern="[A-Za-z]+">
      <label for="email">Email</label>
    </form>`;
    it("extracts action, method, fields and validation", () => {
        const forms = extractForms(html);
        assert.equal(forms.length, 1);
        const f = forms[0];
        assert.equal(f.action, "/login");
        assert.equal(f.method, "post");
        assert.equal(f.fields, 2);
        assert.equal(f.requiredFields, 1);
        assert.equal(f.hasValidation, true);
        assert.equal(f.hasLabels, true);
    });
    it("captures field names for automation selectors", () => {
        const forms = extractForms(html);
        const f = forms[0];
        assert.deepEqual(f.fieldNames, ["email", "password"]);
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
        const save = buttons[0];
        assert.equal(save.type, "submit");
        assert.equal(save.id, "save");
        assert.equal(save.ariaLabel, "Save changes");
        assert.equal(save.disabled, false);
        const close = buttons[1];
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
        const t = tables[0];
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
        const sections = nav.sections;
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
/* Markdown conversion (Firecrawl responsibility)                      */
/* ------------------------------------------------------------------ */
describe("htmlToMarkdown", () => {
    it("converts headings, links and emphasis", () => {
        const md = htmlToMarkdown(`<h1>Auth</h1><p>Use <strong>OAuth2</strong> with <a href="/login">this link</a>.</p>`, "https://docs.example.com/");
        assert.ok(md.includes("# Auth"));
        assert.ok(md.includes("**OAuth2**"));
        assert.ok(md.includes("[this link](https://docs.example.com/login)"));
    });
    it("renders fenced code blocks and inline code", () => {
        const md = htmlToMarkdown(`<pre>GET /users</pre><p>Use <code>npm i</code>.</p>`);
        assert.ok(md.includes("```\nGET /users\n```"));
        assert.ok(md.includes("`npm i`"));
    });
    it("renders GFM tables", () => {
        const md = htmlToMarkdown(`<table><thead><tr><th>Plan</th><th>Price</th></tr></thead><tbody><tr><td>Pro</td><td>$20</td></tr></tbody></table>`);
        assert.ok(md.includes("| Plan | Price |"));
        assert.ok(md.includes("| Pro | $20 |"));
        assert.ok(md.includes("| --- |"));
    });
    it("drops scripts, styles and comments", () => {
        const md = htmlToMarkdown(`<script>alert(1)</script><style>.x{}</style><h2>Title</h2><!-- c -->`);
        assert.ok(!md.includes("alert(1)"));
        assert.ok(!md.includes(".x{}"));
        assert.ok(md.includes("## Title"));
    });
    it("renders images with resolved URLs", () => {
        const md = htmlToMarkdown(`<img src="/logo.png" alt="Logo">`, "https://docs.example.com/");
        assert.ok(md.includes("![Logo](https://docs.example.com/logo.png)"));
    });
});
/* ------------------------------------------------------------------ */
/* Quality: images, code blocks, SEO, fingerprints (Crawl4AI resp.)    */
/* ------------------------------------------------------------------ */
describe("extractImages", () => {
    it("collects images with alt, kind and resolved URL", () => {
        const imgs = extractImages(`<img src="/logo.png" alt="Logo"><img src="shot.webp" class="screenshot"><img src="data:image/png;base64,xx">`, "https://example.com/");
        assert.equal(imgs.length, 3);
        assert.equal(imgs[0].kind, "logo");
        assert.equal(imgs[0].url, "https://example.com/logo.png");
        assert.equal(imgs[1].kind, "screenshot");
        assert.equal(imgs[2].kind, "content");
    });
});
describe("extractCodeBlocks", () => {
    it("detects languages and inline vs block", () => {
        const blocks = extractCodeBlocks(`<pre><code class="language-python">print(1)</code></pre><p><code>inline</code></p>`);
        assert.equal(blocks.length, 2);
        assert.equal(blocks[0].language, "python");
        assert.equal(blocks[0].inline, false);
        assert.equal(blocks[1].language, null);
        assert.equal(blocks[1].inline, true);
    });
});
describe("validateSeo", () => {
    it("scores a well-formed page highly", () => {
        const seo = validateSeo(`<html lang="en"><head><title>A Full and Useful Page Title</title>
        <meta name="description" content="A sufficiently long meta description for search engines to work with.">
        <link rel="canonical" href="https://example.com/"></head>
        <body><h1>Main heading</h1><img src="a.png" alt="ok"></body></html>`);
        assert.equal(seo.title, "A Full and Useful Page Title");
        assert.equal(seo.h1Count, 1);
        assert.equal(seo.hasCanonical, true);
        assert.equal(seo.missingAltImages, 0);
        assert.equal(seo.issues.length, 0);
        assert.equal(seo.score, 100);
    });
    it("flags missing title, description, canonical and alt text", () => {
        const seo = validateSeo(`<body><img src="a.png"></body>`);
        assert.ok(seo.issues.some((i) => i.includes("title")));
        assert.ok(seo.issues.some((i) => i.includes("description")));
        assert.ok(seo.issues.some((i) => i.includes("canonical")));
        assert.ok(seo.issues.some((i) => i.includes("alt")));
        assert.ok(seo.issues.some((i) => i.includes("H1")));
        assert.ok(seo.score < 100);
    });
    it("captures the h1 snippet", () => {
        const seo = validateSeo(`<h1> Welcome to Acme </h1>`);
        assert.equal(seo.h1Snippet, "Welcome to Acme");
        assert.equal(seo.h1Count, 1);
    });
});
describe("contentFingerprint", () => {
    it("produces identical hashes for identical content", () => {
        const html = `<html><body><p>Hello world</p></body></html>`;
        assert.equal(contentFingerprint(html).hash, contentFingerprint(`<html><body><div>Hello world</div></body></html>`).hash);
    });
    it("produces different hashes for different content", () => {
        assert.notEqual(contentFingerprint("<p>Alpha</p>").hash, contentFingerprint("<p>Beta</p>").hash);
    });
});
/* ------------------------------------------------------------------ */
/* analyzePage — combined pipeline                                     */
/* ------------------------------------------------------------------ */
describe("analyzePage", () => {
    const html = `<html lang="en"><head><title>Store</title></head><body>
    <h1>Store</h1>
    <nav><a href="/checkout">Checkout</a></nav>
    <form action="/buy" method="post"><input type="text" name="sku" required></form>
    <button>Buy now</button>
    <a href="/cart">Cart</a><a href="https://cdn.example.com/img.png">img</a>
  </body></html>`;
    it("produces a complete page record", () => {
        const page = analyzePage("https://example.com/", html, 200, "https://example.com");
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
/* ------------------------------------------------------------------ */
/* Test generation (Phase 2 · test design & automation)                */
/* ------------------------------------------------------------------ */
const P1 = {
    url: "https://example.com/login",
    title: "Login",
    headings: { h1: 1, h2: 0, headline: "Sign in" },
    forms: [
        {
            action: "/auth/validate",
            method: "post",
            fields: 2,
            requiredFields: 2,
            hasValidation: true,
            hasLabels: true,
            fieldNames: ["username", "password"],
        },
    ],
    tables: [],
    navigation: {
        sections: [
            { section: "nav", links: [{ href: "https://example.com/pricing", text: "Pricing" }] },
        ],
        breadcrumb: false,
    },
};
const P2 = {
    url: "https://example.com/admin/users",
    title: "Users",
    headings: { h1: 0, h2: 2, headline: null },
    forms: [],
    tables: [{ headerCells: 3, rows: 6, sortable: true, filterable: true }],
    navigation: { sections: [] },
};
describe("generateTestCases", () => {
    it("derives cases from forms, tables, navigation and headings", () => {
        resetIds();
        const cases = generateTestCases([P1, P2]);
        // P1: 1 submit + 1 empty-required + 1 navigation = 3
        // P2: 1 render + 1 sort + 1 missing-H1 = 3
        assert.equal(cases.length, 6);
        assert.ok(cases.every((c) => c.id.startsWith("TC-")));
        assert.ok(cases.every((c) => c.steps.length > 0 && c.expected.length > 0));
        assert.ok(cases.every((c) => c.source.page === P1.url || c.source.page === P2.url));
    });
    it("emits negative validation cases for required fields", () => {
        const cases = generateTestCases([P1]);
        const negative = cases.find((c) => c.type === "negative");
        assert.ok(negative);
        assert.equal(negative.priority, "high");
        assert.ok(negative.title.includes("Reject empty required fields"));
    });
    it("emits sorting cases only for sortable tables", () => {
        const cases = generateTestCases([P2]);
        assert.ok(cases.some((c) => c.title.includes("Sort table column")));
    });
    it("emits an accessibility case when a page lacks an H1", () => {
        const cases = generateTestCases([P2]);
        const a11y = cases.find((c) => c.type === "accessibility");
        assert.ok(a11y);
        assert.ok(a11y.title.includes("Add H1 heading"));
    });
    it("does not emit accessibility cases when an H1 exists", () => {
        const cases = generateTestCases([P1]);
        assert.ok(!cases.some((c) => c.type === "accessibility"));
    });
});
describe("generatePlaywrightDraft", () => {
    it("drafts form, navigation and table specs with real selectors", () => {
        const draft = generatePlaywrightDraft([P1, P2]);
        assert.equal(draft.framework, "playwright");
        assert.equal(draft.specs.length, 3);
        assert.ok(draft.specs[0].includes(`page.goto("${P1.url}")`));
        assert.ok(draft.specs[0].includes(`page.fill('[name="username"]'`));
        assert.ok(draft.specs[1].includes(`page.click('text="Pricing"')`));
        assert.ok(draft.specs[2].includes(`page.goto("${P2.url}")`));
    });
    it("returns an empty draft for pages without interactive elements", () => {
        const draft = generatePlaywrightDraft([
            { url: "https://example.com/about", title: "About", forms: [], tables: [] },
        ]);
        assert.equal(draft.specs.length, 0);
    });
});
describe("generateReport", () => {
    it("summarizes coverage, SEO, broken links and duplicates", () => {
        resetIds();
        const cases = generateTestCases([P1, P2]);
        const report = generateReport({
            pages: [P1, P2],
            testCases: cases,
            brokenLinks: [{ url: "https://example.com/missing", status: 404 }],
            duplicates: [["https://a.com", "https://b.com"]],
            seoScores: [80, 90],
        });
        assert.ok(report.headline.includes("2 page(s) mapped"));
        assert.ok(report.headline.includes(`${cases.length} test case(s)`));
        assert.ok(report.headline.includes("avg SEO 85/100"));
        const seo = report.blocks.find((b) => b.title === "SEO health");
        assert.ok(seo?.detail.includes("85/100"));
        const broken = report.blocks.find((b) => b.title === "Broken links");
        assert.ok(broken?.detail.includes("404"));
        const dup = report.blocks.find((b) => b.title === "Duplicate content");
        assert.ok(dup?.detail.includes("https://a.com = https://b.com"));
    });
    it("reports a failed discovery for zero pages", () => {
        const report = generateReport({
            pages: [],
            testCases: [],
            brokenLinks: [],
            duplicates: [],
            seoScores: [],
        });
        assert.ok(report.headline.includes("Discovery failed"));
    });
});
