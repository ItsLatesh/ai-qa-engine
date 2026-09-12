import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MAX_CASES_PER_PAGE, MIN_CASES_PER_PAGE, generateTestCases, perPageTarget, resetIds, } from "./testgen.js";
import { generatePlaywrightDraft, generateReport, } from "./automation.js";
/* ------------------------------------------------------------------ */
/* Fixtures                                                            */
/* ------------------------------------------------------------------ */
function simplePage(url) {
    return {
        url,
        title: "Simple",
        headings: { h1: 1, h2: 1, headline: "Simple" },
        forms: [],
        tables: [],
        navigation: { sections: [] },
    };
}
function richPage(url) {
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
            sections: [
                { section: "nav", links: [{ href: "https://example.com/a", text: "A" }] },
            ],
            breadcrumb: true,
        },
        interactive: 45,
    };
}
/* ------------------------------------------------------------------ */
/* Capacity contract: 1,000 floor · 2,000 cap per page                 */
/* ------------------------------------------------------------------ */
describe("perPageTarget — richness scaling", () => {
    it("floors simple pages at 1,000", () => {
        assert.equal(perPageTarget(simplePage("https://example.com/simple")), 1000);
    });
    it("scales rich pages toward the 2,000 cap", () => {
        const t = perPageTarget(richPage("https://example.com/admin"));
        assert.ok(t > 1000, `expected > 1000, got ${t}`);
        assert.ok(t <= 2000, `expected <= 2000, got ${t}`);
    });
    it("never exceeds the cap even for extremely rich pages", () => {
        const extreme = richPage("https://example.com/x");
        extreme.interactive = 500;
        extreme.forms = Array.from({ length: 10 }, () => ({
            action: "/x",
            method: "post",
            fields: 5,
            requiredFields: 1,
            hasValidation: true,
            hasLabels: true,
        }));
        assert.equal(perPageTarget(extreme), 2000);
    });
});
describe("generateTestCases — capacity contract", () => {
    it("generates at least 1,000 cases for a single simple page", () => {
        resetIds();
        const { cases, stats } = generateTestCases([simplePage("https://example.com/one")]);
        assert.equal(cases.length, 1000);
        assert.equal(stats.length, 1);
        assert.equal(stats[0]?.generated, 1000);
        assert.equal(stats[0]?.target, 1000);
    });
    it("generates between 1,000 and 2,000 cases for a rich page", () => {
        resetIds();
        const { cases, stats } = generateTestCases([richPage("https://example.com/admin")]);
        assert.ok(cases.length >= MIN_CASES_PER_PAGE, `got ${cases.length}`);
        assert.ok(cases.length <= MAX_CASES_PER_PAGE, `got ${cases.length}`);
        assert.equal(cases.length, stats[0]?.generated);
        assert.equal(cases.length, stats[0]?.target);
    });
    it("scales totals linearly across many pages", () => {
        resetIds();
        const pages = Array.from({ length: 10 }, (_, i) => simplePage(`https://example.com/p${i}`));
        const { cases, stats } = generateTestCases(pages);
        assert.equal(cases.length, 10_000);
        assert.equal(stats.length, 10);
    });
    it("produces unique ids across the full volume", () => {
        resetIds();
        const { cases } = generateTestCases([
            simplePage("https://example.com/a"),
            richPage("https://example.com/b"),
        ]);
        const ids = new Set(cases.map((c) => c.id));
        assert.equal(ids.size, cases.length, "duplicate ids detected");
    });
    it("every case has steps, expected result and source page", () => {
        resetIds();
        const { cases } = generateTestCases([richPage("https://example.com/rich")]);
        for (const c of cases) {
            assert.ok(c.steps.length > 0, `no steps for ${c.id}`);
            assert.ok(c.expected.length > 0, `no expected for ${c.id}`);
            assert.equal(c.source.page, "https://example.com/rich");
            assert.ok(["high", "medium", "low"].includes(c.priority));
            assert.ok(["high", "medium", "low"].includes(c.risk));
        }
    });
    it("mixes case types across the suites", () => {
        resetIds();
        const { cases } = generateTestCases([richPage("https://example.com/rich")]);
        const types = new Set(cases.map((c) => c.type));
        for (const t of ["functional", "interaction", "responsive", "resilience", "navigation"]) {
            assert.ok(types.has(t), `missing type ${t}`);
        }
    });
    it("structural cases reference real observed capabilities", () => {
        resetIds();
        const { cases } = generateTestCases([richPage("https://example.com/admin")]);
        assert.ok(cases.some((c) => c.title.includes("Submit POST form")));
        assert.ok(cases.some((c) => c.title.includes("Reject empty required fields")));
        assert.ok(cases.some((c) => c.title.includes("Sort table column")));
    });
});
/* ------------------------------------------------------------------ */
/* Automation draft + report                                           */
/* ------------------------------------------------------------------ */
describe("generatePlaywrightDraft", () => {
    it("drafts form, navigation and table specs with real selectors", () => {
        const draft = generatePlaywrightDraft([richPage("https://example.com/admin")]);
        assert.equal(draft.framework, "playwright");
        assert.equal(draft.specs.length, 3);
        assert.ok(draft.specs[0]?.includes(`page.goto("https://example.com/admin")`));
        assert.ok(draft.specs[0]?.includes(`page.fill('[name="username"]'`));
        assert.ok(draft.specs[1]?.includes(`page.click('text="A"')`));
        assert.ok(draft.specs[2]?.includes(`page.goto("https://example.com/admin")`));
    });
    it("returns an empty draft for pages without interactive elements", () => {
        const draft = generatePlaywrightDraft([simplePage("https://example.com/empty")]);
        assert.equal(draft.specs.length, 0);
    });
});
describe("generateReport", () => {
    it("summarizes coverage, SEO, broken links and duplicates", () => {
        resetIds();
        const { cases } = generateTestCases([richPage("https://example.com/admin")]);
        const report = generateReport({
            pages: [richPage("https://example.com/admin")],
            testCases: cases,
            brokenLinks: [{ url: "https://example.com/missing", status: 404 }],
            duplicates: [["https://a.com", "https://b.com"]],
            seoScores: [80, 90],
        });
        assert.ok(report.headline.includes("1 page(s) mapped"));
        assert.ok(report.headline.includes(`${cases.length} test case(s)`));
        assert.ok(report.headline.includes("avg SEO 85/100"));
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
