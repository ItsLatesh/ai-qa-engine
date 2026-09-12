import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  generateTestCases,
  resetIds,
  type DiscoveryPage,
} from "../src/convex/testgen.ts";
import {
  hasExactSnapshot,
  pagesFromArtifacts,
  regenerateAllCases,
  casesToCsv,
} from "../src/lib/test-case-export.ts";

/*
 * Export parity: the full-volume download must reproduce exactly what the
 * engine generated. The engine side runs generateTestCases over its
 * DiscoveryPage[]; the export side rebuilds pages from the persisted
 * artifacts (gen-pages snapshot or legacy inventory reconstruction) and
 * regenerates. These tests run against the REAL browser-side lib
 * (src/lib/test-case-export.ts) — the runner rewrites its "@/convex/testgen"
 * import to the compiled sibling module.
 */

/* ------------------------------------------------------------------ */
/* Fixtures — same shapes the engine persists in crawl artifacts        */
/* ------------------------------------------------------------------ */

function richPage(url: string): DiscoveryPage {
  return {
    url,
    title: "Admin Console",
    headings: { h1: 1, h2: 4, headline: "Admin" },
    forms: [
      {
        action: "/save",
        method: "post",
        fields: 6,
        requiredFields: 2,
        hasValidation: true,
        hasLabels: true,
        fieldNames: ["name", "email", "role", "password"],
      },
    ],
    tables: [
      { headerCells: 5, rows: 12, sortable: true, filterable: true },
      { headerCells: 3, rows: 8, sortable: true, filterable: false },
    ],
    navigation: {
      sections: [{ section: "nav", links: [{ href: url + "/a", text: "A" }] }],
      breadcrumb: true,
    },
    interactive: 45,
  };
}

type Art = Parameters<typeof pagesFromArtifacts>[0];

/* Round-trip through JSON exactly as a Convex artifact stores it. */
function snapshotted(pages: DiscoveryPage[]): Art {
  return { "gen-pages": JSON.parse(JSON.stringify(pages)) } as Art;
}

/* Legacy artifact built from the sliced inventory blocks. */
function legacyArtifacts(page: DiscoveryPage): Art {
  return {
    "page-inventory": [
      { url: page.url, title: page.title, headings: { h1: page.headings.h1, h2: page.headings.h2 } },
    ],
    forms: page.forms.map((f) => ({ page: page.url, ...f })),
    tables: page.tables.map((t) => ({ page: page.url, ...t })),
    "navigation-map": [{ url: page.url, navigation: page.navigation }],
    "component-map": [
      { url: page.url, components: { buttons: 15, inputs: 15, selects: 8, textareas: 7 } },
    ],
  } as Art;
}

/* ------------------------------------------------------------------ */
/* Parity contract — exact engine snapshot                              */
/* ------------------------------------------------------------------ */

describe("export parity — gen-pages snapshot round-trip", () => {
  it("regeneration from the stored snapshot reproduces identical ids", () => {
    const pages = [
      richPage("https://example.com/admin"),
      richPage("https://example.com/settings"),
    ];
    resetIds();
    const engine = generateTestCases(pages);

    resetIds();
    const rebuilt = generateTestCases(pagesFromArtifacts(snapshotted(pages)));

    assert.equal(rebuilt.cases.length, engine.cases.length);
    for (let i = 0; i < engine.cases.length; i++) {
      assert.equal(rebuilt.cases[i]?.id, engine.cases[i]?.id);
      assert.equal(rebuilt.cases[i]?.title, engine.cases[i]?.title);
    }
  });

  it("regeneration survives the artifact JSON round-trip (stats identical)", () => {
    const pages = [richPage("https://example.com/admin")];
    resetIds();
    const engine = generateTestCases(pages);

    resetIds();
    const rebuilt = generateTestCases(pagesFromArtifacts(snapshotted(pages)));

    assert.deepEqual(rebuilt.stats, engine.stats);
    assert.deepEqual(
      rebuilt.cases.map((c) => [c.id, c.type, c.priority, c.risk]),
      engine.cases.map((c) => [c.id, c.type, c.priority, c.risk]),
    );
  });

  it("regenerateAllCases honors the capacity contract end to end", () => {
    const { cases, pages } = regenerateAllCases(snapshotted([richPage("https://example.com/admin")]));
    assert.equal(pages, 1);
    assert.ok(cases.length >= 1000 && cases.length <= 2000, `got ${cases.length}`);
    assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  });

  it("hasExactSnapshot flags snapshot vs legacy artifacts", () => {
    assert.equal(hasExactSnapshot(snapshotted([richPage("https://example.com/admin")])), true);
    assert.equal(hasExactSnapshot(legacyArtifacts(richPage("https://example.com/admin"))), false);
    assert.equal(hasExactSnapshot({} as Art), false);
  });
});

/* ------------------------------------------------------------------ */
/* Legacy path — inventory reconstruction still yields full volume      */
/* ------------------------------------------------------------------ */

describe("export parity — legacy artifact reconstruction", () => {
  it("inventory-only artifacts still produce a 1,000+ suite", () => {
    const { cases } = regenerateAllCases(legacyArtifacts(richPage("https://example.com/admin")));
    assert.ok(cases.length >= 1000, `expected >= 1000, got ${cases.length}`);
    assert.ok(cases.length <= 2000, `expected <= 2000, got ${cases.length}`);
  });

  it("empty artifacts produce zero cases without throwing", () => {
    const { cases, pages } = regenerateAllCases({} as Art);
    assert.equal(cases.length, 0);
    assert.equal(pages, 0);
  });
});

/* ------------------------------------------------------------------ */
/* CSV serialization                                                    */
/* ------------------------------------------------------------------ */

describe("casesToCsv", () => {
  it("emits a header plus one quoted row per case", () => {
    resetIds();
    const { cases } = generateTestCases([richPage("https://example.com/admin")]);
    const csv = casesToCsv(cases.slice(0, 5));
    const lines = csv.split("\r\n");
    assert.ok(lines[0]?.startsWith("id,title,type,priority,risk,page,source_kind,steps,expected"));
    assert.equal(lines.length, 6);
    assert.ok(lines[1]?.startsWith("TC-0001,"));
  });
});
