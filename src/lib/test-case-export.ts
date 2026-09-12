/*
 * Full test-case export (browser side).
 *
 * The crawl artifacts persist a representative 200-case sample plus the
 * generation stats; the full volume (1,000–2,000 cases per page) exceeds
 * Convex's 1 MB document limit. Because the generator is pure and
 * deterministic, the browser can rebuild the COMPLETE set from the stored
 * per-page observations and download all of it — same suite mix, same
 * capacity contract (floor 1,000 · cap 2,000 per page).
 */
import type { DiscoveryPage, TestCase } from "@/convex/testgen";
import { generateTestCases, resetIds } from "@/convex/testgen";

/* ------------------------------------------------------------------ */
/* Artifact shapes (subset consumed here)                              */
/* ------------------------------------------------------------------ */

interface ExportPageInventoryEntry {
  url: string;
  title: string | null;
  headline?: unknown;
  headings?: { h1?: number; h2?: number };
}

interface ExportFormEntry {
  page: string;
  action?: string | null;
  method?: string;
  fields?: number;
  requiredFields?: number;
  hasValidation?: boolean;
  hasLabels?: boolean;
  fieldNames?: string[];
}

interface ExportTableEntry {
  page: string;
  headerCells?: number;
  rows?: number;
  sortable?: boolean;
  filterable?: boolean;
}

interface ExportNavEntry {
  url: string;
  navigation?: {
    sections?: { section: string; links: { href: string; text: string }[] }[];
    breadcrumb?: boolean;
  };
}

interface ExportComponentEntry {
  url: string;
  components?: Record<string, number | string[] | boolean>;
}

export interface ExportArtifacts {
  seed?: string;
  origin?: string;
  "page-inventory"?: ExportPageInventoryEntry[];
  forms?: ExportFormEntry[];
  tables?: ExportTableEntry[];
  "navigation-map"?: ExportNavEntry[];
  "component-map"?: ExportComponentEntry[];
  [key: string]: unknown;
}

/* ------------------------------------------------------------------ */
/* Reconstruct the generator inputs from stored artifacts              */
/* ------------------------------------------------------------------ */

export function pagesFromArtifacts(art: ExportArtifacts): DiscoveryPage[] {
  const inventory = art["page-inventory"] ?? [];
  const componentsByUrl = new Map<string, Record<string, number | string[] | boolean>>();
  for (const c of art["component-map"] ?? []) {
    if (c.url && c.components) componentsByUrl.set(c.url, c.components);
  }
  const navByUrl = new Map<string, ExportNavEntry["navigation"]>();
  for (const n of art["navigation-map"] ?? []) {
    if (n.url) navByUrl.set(n.url, n.navigation);
  }
  const formsByPage = new Map<string, ExportFormEntry[]>();
  for (const f of art.forms ?? []) {
    const list = formsByPage.get(f.page) ?? [];
    list.push(f);
    formsByPage.set(f.page, list);
  }
  const tablesByPage = new Map<string, ExportTableEntry[]>();
  for (const t of art.tables ?? []) {
    const list = tablesByPage.get(t.page) ?? [];
    list.push(t);
    tablesByPage.set(t.page, list);
  }

  const count = (components: Record<string, number | string[] | boolean> | undefined, key: string): number =>
    Number(components?.[key]) || 0;

  return inventory.map((entry) => {
    const components = componentsByUrl.get(entry.url);
    const nav = navByUrl.get(entry.url);
    const forms = (formsByPage.get(entry.url) ?? []).map((f) => ({
      action: f.action ?? null,
      method: f.method ?? "get",
      fields: f.fields ?? 0,
      requiredFields: f.requiredFields ?? 0,
      hasValidation: f.hasValidation ?? false,
      hasLabels: f.hasLabels ?? false,
      fieldNames: f.fieldNames,
    }));
    const tables = (tablesByPage.get(entry.url) ?? []).map((t) => ({
      headerCells: t.headerCells ?? 0,
      rows: t.rows ?? 0,
      sortable: t.sortable ?? false,
      filterable: t.filterable ?? false,
    }));
    return {
      url: entry.url,
      title: entry.title,
      headings: {
        h1: entry.headings?.h1 ?? 0,
        h2: entry.headings?.h2 ?? 0,
        headline: (entry.headline as string | null) ?? null,
      },
      forms,
      tables,
      navigation: {
        sections: nav?.sections ?? [],
        breadcrumb: nav?.breadcrumb ?? false,
      },
      interactive:
        count(components, "buttons") +
        count(components, "inputs") +
        count(components, "selects") +
        count(components, "textareas"),
    } satisfies DiscoveryPage;
  });
}

/* ------------------------------------------------------------------ */
/* Regenerate the full volume deterministically                        */
/* ------------------------------------------------------------------ */

export function regenerateAllCases(
  art: ExportArtifacts,
): { cases: TestCase[]; pages: number } {
  const pages = pagesFromArtifacts(art);
  resetIds();
  const { cases } = generateTestCases(pages);
  return { cases, pages: pages.length };
}

/* ------------------------------------------------------------------ */
/* CSV serialization                                                   */
/* ------------------------------------------------------------------ */

const CSV_COLUMNS = [
  "id",
  "title",
  "type",
  "priority",
  "risk",
  "page",
  "source_kind",
  "steps",
  "expected",
] as const;

function csvCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function casesToCsv(cases: TestCase[]): string {
  const lines: string[] = [CSV_COLUMNS.join(",")];
  for (const c of cases) {
    lines.push(
      [
        c.id,
        c.title,
        c.type,
        c.priority,
        c.risk,
        c.source.page,
        c.source.kind,
        c.steps.map((s, i) => `${i + 1}. ${s}`).join(" | "),
        c.expected,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return lines.join("\r\n");
}
