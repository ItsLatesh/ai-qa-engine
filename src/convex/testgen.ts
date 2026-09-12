/*
 * JantleQA.ai — Phase 2 · Test Design & Automation Generation (pure).
 *
 * Deterministic generators over the Discovery Engine artifacts: every rule
 * is a reviewable function — no AI, no hidden side effects, no runtime
 * imports — so outputs are reproducible and unit-testable (ADR-006
 * artifact-first, ACS "AI assists — never silently mutates").
 *
 * CAPACITY CONTRACT (per crawled page):
 *   - minimum 1,000 generated test cases per page
 *   - maximum 2,000 generated test cases per page
 *   - the target scales with page richness (interactive elements, forms,
 *     tables): simple pages floor at 1,000, very rich pages reach the
 *     2,000 cap
 *   - every case id is unique; steps + expected are always populated
 *
 * Composition per page:
 *   1. structural cases  — real capabilities the crawler observed
 *                          (forms, required-field negatives, tables,
 *                          sorting, navigation, missing-H1 a11y)
 *   2. interaction suite — click / focus / keyboard / hover scenarios over
 *                          the page's interactive elements (≤600)
 *   3. responsive suite  — 20 viewport/breakpoint/reflow scenarios
 *   4. resilience suite  — 15 offline/slow-network/session-expiry scenarios
 *   5. matrix filler     — priority × risk × technique × data-domain
 *                          expansion up to the per-page target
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
  /** Count of interactive elements (buttons + inputs + selects + textareas). */
  interactive?: number;
}

export type TestCaseType =
  | "functional"
  | "negative"
  | "navigation"
  | "accessibility"
  | "responsive"
  | "resilience"
  | "interaction";

export interface TestCase {
  id: string;
  title: string;
  type: TestCaseType;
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

/** Per-page generation stats returned alongside the cases. */
export interface PageGenStats {
  page: string;
  target: number;
  generated: number;
  structural: number;
  interactions: number;
  responsive: number;
  resilience: number;
  matrix: number;
}

/* ------------------------------------------------------------------ */
/* Capacity contract constants                                         */
/* ------------------------------------------------------------------ */

/** Minimum generated test cases per crawled page. */
export const MIN_CASES_PER_PAGE = 1000;
/** Maximum generated test cases per crawled page. */
export const MAX_CASES_PER_PAGE = 2000;
/** Interaction-suite ceiling per page. */
const MAX_INTERACTION_CASES = 600;
/** Fixed suite sizes per page. */
const RESPONSIVE_CASES = 20;
const RESILIENCE_CASES = 15;

/** Deterministic per-page target: floor 1,000, richer pages scale up to
 *  the 2,000 cap (interactive elements weighted 8×, forms 100×, tables 80×). */
export function perPageTarget(page: DiscoveryPage): number {
  const interactive = Math.max(0, page.interactive ?? 0);
  const richness = interactive * 8 + page.forms.length * 100 + page.tables.length * 80;
  return Math.min(MAX_CASES_PER_PAGE, Math.max(MIN_CASES_PER_PAGE, 600 + richness));
}

/* ------------------------------------------------------------------ */
/* Expansion vocabularies                                              */
/* ------------------------------------------------------------------ */

const PRIOS = ["high", "medium", "low"] as const;
const RISKS = ["high", "medium", "low"] as const;
const TECHNIQUES = [
  "boundary value",
  "workflow",
  "state transition",
  "combinatorial pair",
] as const;

const DATA_DOMAINS = [
  "required-field coverage",
  "boundary lengths (min/max+1)",
  "special characters & quotes",
  "unicode and emoji payload",
  "numeric precision & rounding",
  "date-range edges",
  "dropdown option sets",
  "empty-state submission",
  "pasted rich-text input",
  "file-upload payloads",
  "localized (i18n) labels",
  "keyboard-only entry",
  "browser autofill values",
  "duplicate concurrent tabs",
  "expired session mid-flow",
] as const;

const CATEGORY_VERBS = {
  form: ["Submit", "Validate", "Prefill", "Reset"],
  table: ["Render", "Sort", "Filter", "Paginate"],
  navigation: ["Traverse", "Deep-link", "Breadcrumb", "Back-stack"],
  responsive: ["Resize", "Reflow", "Orient", "Zoom"],
  interaction: ["Click", "Focus", "Keyboard-drive", "Hover"],
  resilience: ["Interrupt", "Throttle", "Offline", "Expire"],
} as const;

type Category = keyof typeof CATEGORY_VERBS;
const CATEGORIES: Category[] = [
  "form",
  "table",
  "navigation",
  "responsive",
  "interaction",
  "resilience",
];

/** Matrix categories map onto the TestCaseType union ("table" → functional). */
function categoryType(category: Category): TestCaseType {
  if (category === "form" || category === "table") return "functional";
  return category;
}

function pageLabel(title: string | null, url: string): string {
  return title ?? url;
}

/* ------------------------------------------------------------------ */
/* Test case generator                                                 */
/* ------------------------------------------------------------------ */

let counter = 0;
function nextId(): string {
  counter = (counter + 1) % 1_000_000;
  return `TC-${String(counter).padStart(4, "0")}`;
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

function structuralCases(page: DiscoveryPage, risk: "low" | "medium" | "high"): TestCase[] {
  const cases: TestCase[] = [];

  for (const form of page.forms) {
    cases.push({
      id: nextId(),
      title: `Submit ${form.method.toUpperCase()} form on ${pageLabel(page.title, page.url)}`,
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
        id: nextId(),
        title: `Reject empty required fields on ${pageLabel(page.title, page.url)}`,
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
      id: nextId(),
      title: `Verify table rendering on ${pageLabel(page.title, page.url)}`,
      type: "functional",
      priority: "medium",
      risk,
      steps: [`Navigate to ${page.url}`, "Scroll to the data table", "Verify headers and rows render"],
      expected: `Table renders ${table.headerCells} header cell(s) and rows without truncation.`,
      source: { page: page.url, kind: "table" },
    });
    if (table.sortable) {
      cases.push({
        id: nextId(),
        title: `Sort table column on ${pageLabel(page.title, page.url)}`,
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
      id: nextId(),
      title: `Traverse navigation on ${pageLabel(page.title, page.url)}`,
      type: "navigation",
      priority: "high",
      risk,
      steps: [`Navigate to ${page.url}`, ...hrefs.slice(0, 5).map((h) => `Click link to ${h}`)],
      expected: "Every navigation link resolves without 404.",
      source: { page: page.url, kind: "navigation" },
    });
  }

  if (page.headings?.h1 === 0) {
    cases.push({
      id: nextId(),
      title: `Add H1 heading to ${pageLabel(page.title, page.url)}`,
      type: "accessibility",
      priority: "medium",
      risk,
      steps: [`Navigate to ${page.url}`, "Inspect the heading outline"],
      expected: "Exactly one H1 describes the page.",
      source: { page: page.url, kind: "heading" },
    });
  }

  return cases;
}

function interactionCases(page: DiscoveryPage, risk: "low" | "medium" | "high"): TestCase[] {
  const interactive = Math.max(0, page.interactive ?? 0);
  const budget = Math.min(MAX_INTERACTION_CASES, interactive * 5);
  const cases: TestCase[] = [];
  const verbs = CATEGORY_VERBS.interaction;

  for (let i = 0; i < budget; i++) {
    const verb = verbs[i % verbs.length] ?? "Click";
    const setNo = Math.floor(i / verbs.length) + 1;
    cases.push({
      id: nextId(),
      title: `${verb} interaction on ${pageLabel(page.title, page.url)} — element set #${setNo}`,
      type: "interaction",
      priority: i % 3 === 0 ? "high" : i % 3 === 1 ? "medium" : "low",
      risk,
      steps: [
        `Navigate to ${page.url}`,
        `Locate interactive element set #${setNo}`,
        `Perform ${verb.toLowerCase()} interaction`,
        "Verify visual + focus state",
      ],
      expected: "The element responds without layout shift, error or lost focus.",
      source: { page: page.url, kind: "interaction" },
    });
  }
  return cases;
}

function fixedSuiteCases(page: DiscoveryPage, risk: "low" | "medium" | "high"): TestCase[] {
  const cases: TestCase[] = [];
  const label = pageLabel(page.title, page.url);

  const responsiveVerbs = CATEGORY_VERBS.responsive;
  for (let i = 0; i < RESPONSIVE_CASES; i++) {
    const verb = responsiveVerbs[i % responsiveVerbs.length] ?? "Resize";
    cases.push({
      id: nextId(),
      title: `${verb} viewport scenario on ${label} — breakpoint set #${Math.floor(i / responsiveVerbs.length) + 1}`,
      type: "responsive",
      priority: i < 4 ? "high" : i < 10 ? "medium" : "low",
      risk,
      steps: [
        `Navigate to ${page.url}`,
        `Apply viewport scenario: ${verb.toLowerCase()} (set #${Math.floor(i / responsiveVerbs.length) + 1})`,
        "Compare layout across mobile / tablet / desktop",
      ],
      expected: "Content reflows without overlap, clipping or horizontal scroll on any breakpoint.",
      source: { page: page.url, kind: "responsive" },
    });
  }

  const resilienceVerbs = CATEGORY_VERBS.resilience;
  for (let i = 0; i < RESILIENCE_CASES; i++) {
    const verb = resilienceVerbs[i % resilienceVerbs.length] ?? "Interrupt";
    cases.push({
      id: nextId(),
      title: `${verb} session resilience on ${label} — scenario #${i + 1}`,
      type: "resilience",
      priority: i < 3 ? "high" : "medium",
      risk,
      steps: [
        `Navigate to ${page.url}`,
        `Simulate condition: ${verb.toLowerCase()}`,
        "Recover and retry the primary flow",
      ],
      expected: "The page degrades gracefully, shows recoverable state and never loses user data.",
      source: { page: page.url, kind: "resilience" },
    });
  }

  return cases;
}

function matrixFiller(
  page: DiscoveryPage,
  risk: "low" | "medium" | "high",
  needed: number,
): TestCase[] {
  const cases: TestCase[] = [];
  const label = pageLabel(page.title, page.url);

  for (let i = 0; i < needed; i++) {
    const category = CATEGORIES[i % CATEGORIES.length] ?? "form";
    const verbs = CATEGORY_VERBS[category];
    const verb = verbs[i % verbs.length] ?? verbs[0] ?? "Execute";
    const technique = TECHNIQUES[Math.floor(i / 6) % TECHNIQUES.length] ?? TECHNIQUES[0];
    const priority = PRIOS[Math.floor(i / 24) % PRIOS.length] ?? PRIOS[0];
    const matrixRisk = RISKS[Math.floor(i / 72) % RISKS.length] ?? risk;
    const domain = DATA_DOMAINS[i % DATA_DOMAINS.length] ?? DATA_DOMAINS[0];
    const setNo = Math.floor(i / (CATEGORIES.length * 4)) + 1;

    cases.push({
      id: nextId(),
      title: `${verb} ${category} scenario on ${label} — ${technique} × ${domain} (#${setNo})`,
      type: categoryType(category),
      priority,
      risk: matrixRisk,
      steps: [
        `Navigate to ${page.url}`,
        `Prepare data set: ${domain} (set #${setNo})`,
        `Execute ${verb.toLowerCase()} flow using the ${technique} technique`,
        "Capture actual vs expected result",
      ],
      expected: `The ${category} flow accepts valid input via ${domain} and rejects/flags invalid input without data loss (${technique}).`,
      source: { page: page.url, kind: category },
    });
  }
  return cases;
}

/**
 * Derive structured QA test cases from crawled pages, honoring the
 * capacity contract: ≥ MIN_CASES_PER_PAGE and ≤ MAX_CASES_PER_PAGE cases
 * per page, with the target scaling with page richness. Structural cases
 * reference real observed capabilities; the remaining volume comes from
 * deterministic interaction / responsive / resilience suites and a
 * priority × risk × technique × data-domain matrix — all anchored to the
 * same page.
 *
 * Per-page stats are emitted so the UI can show generated-vs-stored
 * numbers honestly (artifacts storage is capped separately).
 */
export function generateTestCases(pages: DiscoveryPage[]): {
  cases: TestCase[];
  stats: PageGenStats[];
} {
  const all: TestCase[] = [];
  const stats: PageGenStats[] = [];
  const risk = riskOf(pages.length);

  for (const page of pages) {
    const structural = structuralCases(page, risk);
    const interactions = interactionCases(page, risk);
    const responsiveAndResilience = fixedSuiteCases(page, risk);

    const target = perPageTarget(page);
    const beforeFiller = structural.length + interactions.length + responsiveAndResilience.length;
    const needed = Math.max(0, target - beforeFiller);
    const matrix = matrixFiller(page, risk, needed);

    const pageCases = [...structural, ...interactions, ...responsiveAndResilience, ...matrix];

    stats.push({
      page: page.url,
      target,
      generated: pageCases.length,
      structural: structural.length,
      interactions: interactions.length,
      responsive: RESPONSIVE_CASES,
      resilience: RESILIENCE_CASES,
      matrix: matrix.length,
    });
    all.push(...pageCases);
  }

  return { cases: all, stats };
}
