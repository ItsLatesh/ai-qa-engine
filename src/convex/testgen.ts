/*
 * JantleQA.ai — Phase 2 · Test Design & Automation Generation (pure).
 *
 * Deterministic generators over the Discovery Engine artifacts: every rule
 * is a reviewable function — no AI, no hidden side effects, no runtime
 * imports — so outputs are reproducible and unit-testable (ADR-006
 * artifact-first, ACS "AI assists — never silently mutates").
 */

/* ------------------------------------------------------------------ */
/* Types (kept in-file: zero runtime imports keeps the module pure and */
/* safe for the transpile-based sandbox test runner)                   */
/* ------------------------------------------------------------------ */

export interface NavSection {
  section: string;
  links: { href: string; text: string }[];
}

export interface DiscoveryForm {
  action: string | null;
  method: string;
  fields: number;
  requiredFields: number;
  hasValidation: boolean;
  hasLabels: boolean;
  fieldNames?: string[];
}

export interface DiscoveryTable {
  headerCells: number;
  rows: number;
  sortable: boolean;
  filterable: boolean;
}

export interface DiscoveryPage {
  url: string;
  title: string | null;
  headings?: { h1: number; h2: number; headline?: string | null };
  forms: DiscoveryForm[];
  tables: DiscoveryTable[];
  navigation?: { sections: NavSection[]; breadcrumb?: boolean };
}

export interface TestCase {
  id: string;
  title: string;
  type: "functional" | "negative" | "navigation" | "accessibility";
  priority: "high" | "medium" | "low";
  risk: "low" | "medium" | "high";
  steps: string[];
  expected: string;
  source: { page: string; kind: string };
}

export interface PlaywrightDraft {
  framework: "playwright";
  specs: string[];
}

export interface ReportBlock {
  title: string;
  detail: string;
}

export type Issue = { url: string; status: number | string };

/* ------------------------------------------------------------------ */
/* Test case generator                                                 */
/* ------------------------------------------------------------------ */

let counter = 0;
function nextId(prefix: string): string {
  counter = (counter + 1) % 10000;
  return `${prefix}-${String(counter).padStart(3, "0")}`;
}

/** Test isolation — resets the generated-ID counter (used by tests). */
export function resetIds(): void {
  counter = 0;
}

function riskOf(pages: number): "low" | "medium" | "high" {
  if (pages <= 1) return "medium";
  if (pages <= 3) return "low";
  return "high";
}

/**
 * Derive structured QA test cases from crawled pages. Every rule fires on
 * an observed capability (form / table / navigation / metadata / SEO), so
 * cases always reference real pages.
 */
export function generateTestCases(pages: DiscoveryPage[]): TestCase[] {
  const cases: TestCase[] = [];

  for (const page of pages) {
    const risk = riskOf(pages.length);

    for (const form of page.forms) {
      cases.push({
        id: nextId("TC"),
        title: `Submit ${form.method.toUpperCase()} form on ${page.title ?? page.url}`,
        type: "functional",
        priority: form.requiredFields > 0 ? "high" : "medium",
        risk,
        steps: [
          `Navigate to ${page.url}`,
          "Fill every required field with valid data",
          "Submit the form",
        ],
        expected: `The form posts to ${form.action ?? "its action URL"} and the app shows a success state.`,
        source: { page: page.url, kind: "form" },
      });
      if (form.requiredFields > 0) {
        cases.push({
          id: nextId("TC"),
          title: `Reject empty required fields on ${page.title ?? page.url}`,
          type: "negative",
          priority: "high",
          risk,
          steps: [`Navigate to ${page.url}`, "Leave required fields empty", "Submit the form"],
          expected: "Validation messages appear and submission is blocked.",
          source: { page: page.url, kind: "form" },
        });
      }
    }

    for (const table of page.tables) {
      cases.push({
        id: nextId("TC"),
        title: `Verify table rendering on ${page.title ?? page.url}`,
        type: "functional",
        priority: "medium",
        risk,
        steps: [`Navigate to ${page.url}`, "Scroll to the data table", "Verify headers and rows render"],
        expected: `Table renders ${table.headerCells} header cell(s) and rows without truncation.`,
        source: { page: page.url, kind: "table" },
      });
      if (table.sortable) {
        cases.push({
          id: nextId("TC"),
          title: `Sort table column on ${page.title ?? page.url}`,
          type: "functional",
          priority: "medium",
          risk,
          steps: [`Navigate to ${page.url}`, "Click a sortable column header"],
          expected: "Row order changes and an aria-sort / sorting indicator appears.",
          source: { page: page.url, kind: "table" },
        });
      }
    }

    const nav = page.navigation?.sections ?? [];
    if (nav.length > 0) {
      const hrefs = nav.flatMap((s: NavSection) => s.links.map((l) => l.href));
      cases.push({
        id: nextId("TC"),
        title: `Traverse navigation on ${page.title ?? page.url}`,
        type: "navigation",
        priority: "high",
        risk,
        steps: [
          `Navigate to ${page.url}`,
          ...hrefs.slice(0, 5).map((h) => `Click link to ${h}`),
        ],
        expected: "Every navigation link resolves without 404.",
        source: { page: page.url, kind: "navigation" },
      });
    }

    if (page.headings?.h1 === 0) {
      cases.push({
        id: nextId("TC"),
        title: `Add H1 heading to ${page.title ?? page.url}`,
        type: "accessibility",
        priority: "medium",
        risk,
        steps: [`Navigate to ${page.url}`, "Inspect the heading outline"],
        expected: "Exactly one H1 describes the page.",
        source: { page: page.url, kind: "heading" },
      });
    }
  }

  return cases;
}

/* ------------------------------------------------------------------ */
/* Playwright automation draft generator                               */
/* ------------------------------------------------------------------ */

/**
 * Draft Playwright specs from the highest-value discovered flows. This is a
 * deterministic scaffold a QA engineer reviews and extends — never a final
 * automation suite (ACS: AI assists, never silently mutates).
 */
export function generatePlaywrightDraft(pages: DiscoveryPage[]): PlaywrightDraft {
  const specs: string[] = [];

  let formTarget: { page: DiscoveryPage; form: DiscoveryForm } | null = null;
  for (const p of pages) {
    const f = p.forms[0];
    if (f) {
      formTarget = { page: p, form: f };
      break;
    }
  }
  if (formTarget) {
    const { page, form } = formTarget;
    const fieldNames = (form.fieldNames ?? []).slice(0, 4);
    specs.push(
      [
        `test("submit form on ${page.url}", async ({ page }) => {`,
        `  await page.goto("${page.url}");`,
        ...fieldNames.map(
          (n: string) => `  await page.fill('[name="${n}"]', 'test-value');`,
        ),
        `  await page.click('button[type="submit"]');`,
        `  // TODO(review): assert the app's success state`,
        `});`,
      ].join("\n"),
    );
  }

  const navPage = pages.find((p) => (p.navigation?.sections?.length ?? 0) > 0);
  if (navPage) {
    const firstNav = navPage.navigation?.sections[0];
    const firstLink = firstNav?.links[0];
    if (firstLink) {
      specs.push(
        [
          `test("navigate from ${navPage.url}", async ({ page }) => {`,
          `  await page.goto("${navPage.url}");`,
          `  await page.click('text="${firstLink.text || firstLink.href}"');`,
          `  await page.waitForLoadState("networkidle");`,
          `  // TODO(review): assert the destination URL`,
          `});`,
        ].join("\n"),
      );
    }
  }

  const tablePage = pages.find((p) => p.tables.length > 0);
  if (tablePage) {
    specs.push(
      [
        `test("render table on ${tablePage.url}", async ({ page }) => {`,
        `  await page.goto("${tablePage.url}");`,
        `  await expect(page.locator("table")).toBeVisible();`,
        `  // TODO(review): assert row count / content`,
        `});`,
      ].join("\n"),
    );
  }

  return { framework: "playwright", specs };
}

/* ------------------------------------------------------------------ */
/* Summary report generator                                            */
/* ------------------------------------------------------------------ */

/**
 * Executive summary of a discovery run: coverage, SEO health, broken
 * infrastructure, duplicates and the generated test surface.
 */
export function generateReport(input: {
  pages: DiscoveryPage[];
  testCases: TestCase[];
  brokenLinks: Issue[];
  duplicates: string[][];
  seoScores: number[];
}): { headline: string; blocks: ReportBlock[] } {
  const { pages, testCases, brokenLinks, duplicates, seoScores } = input;
  const avgSeo =
    seoScores.length > 0
      ? Math.round(seoScores.reduce((a, b) => a + b, 0) / seoScores.length)
      : null;

  const blocks: ReportBlock[] = [
    {
      title: "Coverage",
      detail:
        pages.length > 0
          ? `Crawled ${pages.length} page(s); derived ${testCases.length} test case(s) from observed forms, tables, navigation and heading structure.`
          : "No pages were crawled — the target was unreachable.",
    },
    {
      title: "SEO health",
      detail:
        avgSeo === null
          ? "No SEO data collected."
          : `Average SEO score ${avgSeo}/100 across ${seoScores.length} page(s).`,
    },
    {
      title: "Broken links",
      detail:
        brokenLinks.length === 0
          ? "None detected."
          : `${brokenLinks.length} broken / unreachable link(s): ${brokenLinks
              .map((b) => `${b.url} (${b.status})`)
              .join(", ")}`,
    },
    {
      title: "Duplicate content",
      detail:
        duplicates.length === 0
          ? "None detected."
          : `${duplicates.length} duplicate group(s): ${duplicates.map((d) => d.join(" = ")).join("; ")}`,
    },
  ];

  const headline =
    pages.length === 0
      ? "Discovery failed — target unreachable."
      : `${pages.length} page(s) mapped · ${testCases.length} test case(s) drafted · avg SEO ${avgSeo ?? "n/a"}/100 · ${brokenLinks.length} broken link(s) · ${duplicates.length} duplicate group(s).`;

  return { headline, blocks };
}
