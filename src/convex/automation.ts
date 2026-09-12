/*
 * JantleQA.ai — Phase 2 · Automation draft & report generation (pure).
 *
 * Split from testgen.ts to keep each Convex module small and each write
 * safe. Import-free so the transpile-based sandbox test runner can execute
 * it directly (ADR-006 artifact-first, ACS "AI assists — never silently
 * mutates").
 */

/* ------------------------------------------------------------------ */
/* Types (duplicated from testgen.ts to keep both modules import-free) */
/* ------------------------------------------------------------------ */

export interface DiscoveryFormRef {
  action: string | null;
  method: string;
  fields: number;
  requiredFields: number;
  hasValidation: boolean;
  hasLabels: boolean;
  fieldNames?: string[];
}

export interface DiscoveryPageRef {
  url: string;
  title: string | null;
  forms: DiscoveryFormRef[];
  tables: { headerCells: number; rows: number; sortable: boolean; filterable: boolean }[];
  navigation?: {
    sections: { section: string; links: { href: string; text: string }[] }[];
    breadcrumb?: boolean;
  };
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
/* Playwright automation draft generator                               */
/* ------------------------------------------------------------------ */

/**
 * Draft Playwright specs from the highest-value discovered flows. This is a
 * deterministic scaffold a QA engineer reviews and extends — never a final
 * automation suite (ACS: AI assists, never silently mutates).
 */
export function generatePlaywrightDraft(pages: DiscoveryPageRef[]): PlaywrightDraft {
  const specs: string[] = [];

  let formTarget: { page: DiscoveryPageRef; form: DiscoveryFormRef } | null = null;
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
  pages: DiscoveryPageRef[];
  testCases: { id: string }[];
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
          ? `Crawled ${pages.length} page(s); generated ${testCases.length} test case(s) — structural capabilities, interaction / responsive / resilience suites and the priority × technique × data-domain matrix.`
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
