import type { Doc } from "@/convex/_generated/dataModel";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileJson,
  FileText,
  FlaskConical,
  Globe2,
  ShieldAlert,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { StatusDot, TerminalWindow } from "@/components/terminal";
import { casesToCsv, regenerateAllCases } from "@/lib/test-case-export";
import { cn } from "@/lib/utils";

type Scan = Doc<"scans">;

/* ------------------------------------------------------------------ */
/* Artifact shapes (subset consumed by this viewer)                    */
/* ------------------------------------------------------------------ */

interface TestCaseArtifact {
  id: string;
  title: string;
  type: string;
  priority: string;
  risk: string;
  steps: string[];
  expected: string;
  source: { page: string; kind: string };
}

interface PlaywrightArtifact {
  framework: string;
  specs: string[];
}

interface ReportArtifact {
  headline: string;
  blocks: { title: string; detail: string }[];
}

interface TestCaseStats {
  page: string;
  target: number;
  generated: number;
  structural: number;
  interactions: number;
  responsive: number;
  resilience: number;
  matrix: number;
}

interface AppMapEntry {
  url: string;
  depth: number;
  title: string | null;
  status: number;
  linksOut: number;
  forms: number;
  components: number | undefined;
}

interface SeoEntry {
  url: string;
  seo?: { score: number; issues: string[] } | null;
}

interface BrokenLink {
  url: string;
  status: number | string;
}

interface Artifacts {
  seed?: string;
  origin?: string;
  crawledAt?: string;
  summary?: {
    pages?: number;
    testCases?: number;
    coveragePct?: number;
    riskScore?: number;
    brokenLinks?: number;
    duplicates?: number;
    seoScore?: number;
    flows?: number;
  };
  report?: ReportArtifact;
  "test-cases"?: TestCaseArtifact[];
  "test-cases-total"?: number;
  "test-cases-stats"?: TestCaseStats[];
  "playwright-draft"?: PlaywrightArtifact;
  "application-map"?: AppMapEntry[];
  "seo"?: SeoEntry[];
  "broken-links"?: BrokenLink[];
  duplicates?: { fingerprint: string; urls: string[] }[];
  issues?: string[];
  [key: string]: unknown;
}

function parseArtifacts(scan: Scan): Artifacts | null {
  if (!scan.artifacts) return null;
  try {
    return JSON.parse(scan.artifacts) as Artifacts;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Export helpers                                                      */
/* ------------------------------------------------------------------ */

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slugHost(url: string | undefined): string {
  if (!url) return "site";
  try {
    return new URL(url).hostname.replace(/^www\./, "").replace(/[^\w.-]/g, "-");
  } catch {
    return "site";
  }
}

function toMarkdownReport(scan: Scan, art: Artifacts): string {
  const lines: string[] = [];
  lines.push(`# JantleQA Discovery Report — ${art.origin ?? scan.targetUrl}`);
  lines.push("");
  lines.push(`- Run: ${new Date(scan.startedAt).toISOString()}`);
  if (art.crawledAt) lines.push(`- Crawled: ${art.crawledAt}`);
  if (art.summary) {
    lines.push(
      `- Pages: ${art.summary.pages ?? 0} · Test cases: ${art.summary.testCases ?? 0} · Coverage: ${art.summary.coveragePct ?? 0}% · Risk: ${art.summary.riskScore ?? 0}`,
    );
  }
  lines.push("");
  if (art.report) {
    lines.push(`## Summary`);
    lines.push("");
    lines.push(art.report.headline);
    lines.push("");
    for (const b of art.report.blocks) {
      lines.push(`### ${b.title}`);
      lines.push(b.detail);
      lines.push("");
    }
  }
  if (art["test-cases"]?.length) {
    const total = art["test-cases-total"] ?? art["test-cases"].length;
    lines.push(
      `## Generated test cases (${art["test-cases"].length} sampled of ${total} total — capacity floor 1,000 · cap 2,000 per page)`,
    );
    lines.push("");
    for (const tc of art["test-cases"]) {
      lines.push(`### ${tc.id} — ${tc.title}`);
      lines.push(`- Type: ${tc.type} · Priority: ${tc.priority} · Risk: ${tc.risk}`);
      lines.push(`- Source: ${tc.source.page} (${tc.source.kind})`);
      lines.push(`- Steps:`);
      tc.steps.forEach((s, i) => lines.push(`  ${i + 1}. ${s}`));
      lines.push(`- Expected: ${tc.expected}`);
      lines.push("");
    }
  }
  const broken = art["broken-links"] ?? [];
  if (broken.length) {
    lines.push(`## Broken links (${broken.length})`);
    lines.push("");
    for (const b of broken) lines.push(`- ${b.url} (${b.status})`);
    lines.push("");
  }
  return lines.join("\n");
}

function toPlaywrightFile(scan: Scan, art: Artifacts): string {
  const specs = art["playwright-draft"]?.specs ?? [];
  return [
    `/*`,
    ` * JantleQA.ai — Playwright automation draft`,
    ` * Target: ${art.origin ?? scan.targetUrl}`,
    ` * Generated: ${art.crawledAt ?? new Date().toISOString()}`,
    ` * Review before running: assertions marked TODO(review).`,
    ` */`,
    `import { test, expect } from "@playwright/test";`,
    ``,
    ...specs.flatMap((s) => [s, ""]),
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* Small presentational pieces                                         */
/* ------------------------------------------------------------------ */

function priorityTone(priority: string): "green" | "amber" | "red" {
  if (priority === "high") return "red";
  if (priority === "medium") return "amber";
  return "green";
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="gap-1.5 rounded border-term-line bg-term-paper/60 text-[11px] text-term-ink hover:bg-term-soft"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check className="size-3.5 text-term-green" /> : <Copy className="size-3.5" />}
      {label}
    </Button>
  );
}

/* ------------------------------------------------------------------ */
/* Main viewer                                                         */
/* ------------------------------------------------------------------ */

export function ScanResults({ scan }: { scan: Scan }) {
  const art = useMemo(() => parseArtifacts(scan), [scan]);
  const [copiedPw, setCopiedPw] = useState(false);

  const summary = art?.summary;
  const testCases = art?.["test-cases"] ?? [];
  const tcTotal = art?.["test-cases-total"] ?? testCases.length;
  const tcStats = art?.["test-cases-stats"] ?? [];
  const pw = art?.["playwright-draft"];
  const appMap = art?.["application-map"] ?? [];
  const seo = art?.["seo"] ?? [];
  const broken = art?.["broken-links"] ?? [];
  const duplicates = art?.duplicates ?? [];
  const issues = art?.issues ?? [];

  const host = slugHost(art?.origin ?? scan.targetUrl);

  const exportJson = () => {
    if (!art) return;
    downloadText(`${host}-discovery-${scan._id.slice(-6)}.json`, JSON.stringify(art, null, 2), "application/json");
  };
  const exportMarkdown = () => {
    downloadText(`${host}-report-${scan._id.slice(-6)}.md`, toMarkdownReport(scan, art ?? {}), "text/markdown");
  };
  const exportPlaywright = () => {
    if (!pw) return;
    downloadText(`${host}-playwright-draft.spec.ts`, toPlaywrightFile(scan, art ?? {}), "text/plain");
  };
  const exportFullCsv = () => {
    if (!art) return;
    const { cases } = regenerateAllCases(art);
    downloadText(
      `${host}-test-cases-full-${scan._id.slice(-6)}.csv`,
      casesToCsv(cases),
      "text/csv;charset=utf-8",
    );
  };
  const exportFullJson = () => {
    if (!art) return;
    const { cases, pages } = regenerateAllCases(art);
    downloadText(
      `${host}-test-cases-full-${scan._id.slice(-6)}.json`,
      JSON.stringify(
        {
          scan: { id: scan._id, targetUrl: scan.targetUrl, startedAt: scan.startedAt },
          capacity: { floorPerPage: 1000, capPerPage: 2000, pages, total: cases.length },
          testCases: cases,
        },
        null,
        2,
      ),
      "application/json",
    );
  };

  if (!art || scan.status !== "completed") {
    return (
      <TerminalWindow title="discovery results — unavailable" status={<StatusDot tone="muted" label="no data" />}>
        <p className="px-5 py-8 text-center text-[12.5px] text-term-muted">
          No completed artifacts for this run.
        </p>
      </TerminalWindow>
    );
  }

  return (
    <TerminalWindow
      title={`discovery results — ${host}`}
      status={<StatusDot tone="green" label="artifacts ready" />}
      bodyClassName="p-0"
    >
      <div className="space-y-5 px-4 py-4 sm:px-5">
        {/* ---- Metric strip ---- */}
        <div className="grid grid-cols-3 gap-px overflow-hidden rounded border border-term-line bg-term-line sm:grid-cols-6">
          {[
            { label: "pages", value: summary?.pages ?? 0 },
            { label: "test cases", value: tcTotal.toLocaleString() },
            { label: "coverage", value: `${summary?.coveragePct ?? 0}%` },
            { label: "risk", value: summary?.riskScore ?? 0 },
            { label: "broken", value: summary?.brokenLinks ?? 0 },
            { label: "dupes", value: summary?.duplicates ?? 0 },
          ].map((m) => (
            <div key={m.label} className="bg-term-paper/80 px-3 py-2.5 text-center">
              <p className="text-[9.5px] uppercase tracking-wider text-term-faint">{m.label}</p>
              <p className="mt-0.5 text-[15px] font-bold text-term-ink">{m.value}</p>
            </div>
          ))}
        </div>

        {/* ---- Report headline ---- */}
        {art.report && (
          <div className="rounded border border-term-line bg-term-soft/50 px-4 py-3">
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-term-green">
              <FileText className="size-3" /> executive summary
            </p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-term-ink">{art.report.headline}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {art.report.blocks.map((b) => (
                <div key={b.title} className="rounded border border-term-line/70 bg-term-paper/60 px-3 py-2">
                  <p className="text-[10.5px] uppercase tracking-wider text-term-muted">{b.title}</p>
                  <p className="mt-1 break-words text-[11.5px] leading-relaxed text-term-ink">{b.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---- Exports ---- */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.18em] text-term-faint">export</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportJson}
            className="gap-1.5 rounded border-term-line bg-term-paper/60 text-[11px] text-term-ink hover:bg-term-soft"
          >
            <FileJson className="size-3.5" /> artifacts.json
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportMarkdown}
            className="gap-1.5 rounded border-term-line bg-term-paper/60 text-[11px] text-term-ink hover:bg-term-soft"
          >
            <FileText className="size-3.5" /> report.md
          </Button>
          {tcTotal > 0 && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={exportFullCsv}
                className="gap-1.5 rounded border-term-green/50 bg-term-green-wash/40 text-[11px] text-term-green hover:bg-term-green-wash"
              >
                <Download className="size-3.5" /> ALL test-cases ({tcTotal.toLocaleString()}) .csv
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={exportFullJson}
                className="gap-1.5 rounded border-term-green/50 bg-term-green-wash/40 text-[11px] text-term-green hover:bg-term-green-wash"
              >
                <FileJson className="size-3.5" /> ALL test-cases .json
              </Button>
            </>
          )}
          {(pw?.specs.length ?? 0) > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={exportPlaywright}
              className="gap-1.5 rounded border-term-line bg-term-paper/60 text-[11px] text-term-ink hover:bg-term-soft"
            >
              <FileCode2 className="size-3.5" /> playwright.spec.ts
            </Button>
          )}
        </div>

        {/* ---- Detail tabs ---- */}
        <Tabs defaultValue="cases" className="w-full">
          <TabsList className="h-auto flex-wrap gap-1 rounded border border-term-line bg-term-soft/60 p-1">
            <TabsTrigger value="cases" className="gap-1 rounded font-mono text-[11px] data-[state=active]:bg-term-green-wash data-[state=active]:text-term-green">
              <FlaskConical className="size-3" /> test cases ({tcTotal.toLocaleString()})
            </TabsTrigger>
            <TabsTrigger value="automation" className="gap-1 rounded font-mono text-[11px] data-[state=active]:bg-term-green-wash data-[state=active]:text-term-green">
              <FileCode2 className="size-3" /> playwright ({pw?.specs.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="pages" className="gap-1 rounded font-mono text-[11px] data-[state=active]:bg-term-green-wash data-[state=active]:text-term-green">
              <Globe2 className="size-3" /> pages ({appMap.length})
            </TabsTrigger>
            <TabsTrigger value="seo" className="gap-1 rounded font-mono text-[11px] data-[state=active]:bg-term-green-wash data-[state=active]:text-term-green">
              seo ({seo.length})
            </TabsTrigger>
            <TabsTrigger value="health" className="gap-1 rounded font-mono text-[11px] data-[state=active]:bg-term-green-wash data-[state=active]:text-term-green">
              <ShieldAlert className="size-3" /> issues ({issues.length})
            </TabsTrigger>
          </TabsList>

          {/* Test cases */}
          <TabsContent value="cases" className="mt-3">
            {tcTotal > testCases.length && (
              <p className="mb-2 rounded border border-term-line bg-term-soft/50 px-3 py-2 text-[11px] leading-relaxed text-term-muted">
                showing first {testCases.length} of{" "}
                <span className="text-term-green">{tcTotal.toLocaleString()}</span> generated cases —
                use “ALL test-cases” above to download the complete set
                {tcStats.length > 0 && (
                  <>
                    {" "}· per page: {tcStats.slice(0, 4).map((s) => s.generated.toLocaleString()).join(", ")}
                    {tcStats.length > 4 ? ", …" : ""} (capacity floor 1,000 · cap 2,000 per page)
                  </>
                )}
              </p>
            )}
            {testCases.length === 0 ? (
              <p className="px-1 py-6 text-center text-[12px] text-term-muted">
                no test cases derived from this run.
              </p>
            ) : (
              <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                {testCases.map((tc, i) => (
                  <motion.div
                    key={tc.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    className="rounded border border-term-line bg-term-paper/70 px-3 py-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-term-green">{tc.id}</span>
                      <Badge
                        variant="outline"
                        className={cn(
                          "rounded border px-1.5 py-0 font-mono text-[9.5px] uppercase tracking-wider",
                          priorityTone(tc.priority) === "red" && "border-term-red/40 text-term-red",
                          priorityTone(tc.priority) === "amber" && "border-term-amber/40 text-term-amber",
                          priorityTone(tc.priority) === "green" && "border-term-green/40 text-term-green",
                        )}
                      >
                        {tc.priority}
                      </Badge>
                      <span className="rounded border border-term-line px-1.5 py-0 font-mono text-[9.5px] uppercase tracking-wider text-term-muted">
                        {tc.type}
                      </span>
                      <span className="ml-auto truncate font-mono text-[10px] text-term-faint" title={tc.source.page}>
                        {tc.source.page}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] text-term-ink">{tc.title}</p>
                    <ol className="mt-1.5 list-decimal space-y-0.5 pl-5 text-[11.5px] text-term-muted">
                      {tc.steps.map((s, j) => (
                        <li key={j}>{s}</li>
                      ))}
                    </ol>
                    <p className="mt-1.5 text-[11.5px] text-term-muted">
                      <span className="text-term-faint">expected:</span> {tc.expected}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Playwright draft */}
          <TabsContent value="automation" className="mt-3">
            {(pw?.specs.length ?? 0) === 0 ? (
              <p className="px-1 py-6 text-center text-[12px] text-term-muted">
                no automation drafted — no forms, navigation or tables were found.
              </p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-term-faint">
                    deterministic drafts — review TODO(review) markers before running.
                  </p>
                  <CopyButton
                    text={toPlaywrightFile(scan, art)}
                    label={copiedPw ? "copied" : "copy spec"}
                  />
                </div>
                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {pw!.specs.map((spec, i) => (
                    <pre
                      key={i}
                      className="overflow-x-auto rounded border border-term-line bg-term-soft/60 px-3 py-2.5 text-[11px] leading-relaxed text-term-ink"
                    >
                      {spec}
                    </pre>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Pages */}
          <TabsContent value="pages" className="mt-3">
            <div className="max-h-96 overflow-y-auto rounded border border-term-line">
              <table className="w-full font-mono text-[11.5px]">
                <thead className="sticky top-0 bg-term-soft/90 text-left text-[10px] uppercase tracking-wider text-term-faint">
                  <tr>
                    <th className="px-3 py-2">url</th>
                    <th className="px-3 py-2">title</th>
                    <th className="px-2 py-2 text-right">d</th>
                    <th className="px-2 py-2 text-right">links</th>
                    <th className="px-2 py-2 text-right">forms</th>
                    <th className="px-3 py-2 text-right">status</th>
                  </tr>
                </thead>
                <tbody>
                  {appMap.map((p) => (
                    <tr key={p.url} className="border-t border-term-line/70 hover:bg-term-green-wash/30">
                      <td className="max-w-52 truncate px-3 py-1.5 text-term-ink" title={p.url}>
                        {p.url.replace(/^https?:\/\//, "")}
                      </td>
                      <td className="max-w-40 truncate px-3 py-1.5 text-term-muted" title={p.title ?? ""}>
                        {p.title ?? "—"}
                      </td>
                      <td className="px-2 py-1.5 text-right text-term-faint">{p.depth}</td>
                      <td className="px-2 py-1.5 text-right text-term-muted">{p.linksOut}</td>
                      <td className="px-2 py-1.5 text-right text-term-muted">{p.forms}</td>
                      <td
                        className={cn(
                          "px-3 py-1.5 text-right",
                          p.status < 400 ? "text-term-green" : "text-term-red",
                        )}
                      >
                        {p.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* SEO */}
          <TabsContent value="seo" className="mt-3">
            <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
              {seo.map((s) => (
                <div key={s.url} className="flex items-center gap-3 rounded border border-term-line bg-term-paper/70 px-3 py-2">
                  <span
                    className={cn(
                      "w-10 shrink-0 text-right font-mono text-[13px] font-bold",
                      (s.seo?.score ?? 0) >= 75 ? "text-term-green" : "text-term-amber",
                    )}
                  >
                    {s.seo?.score ?? 0}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] text-term-ink" title={s.url}>
                      {s.url.replace(/^https?:\/\//, "")}
                    </p>
                    {(s.seo?.issues.length ?? 0) > 0 && (
                      <p className="truncate text-[10.5px] text-term-faint" title={s.seo?.issues.join(" · ")}>
                        {s.seo?.issues.join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Issues / broken links / duplicates */}
          <TabsContent value="health" className="mt-3">
            <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
              {broken.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[10px] uppercase tracking-wider text-term-red">
                    broken / unreachable links ({broken.length})
                  </p>
                  <div className="space-y-1">
                    {broken.map((b) => (
                      <p key={`${b.url}-${b.status}`} className="truncate rounded border border-term-line/70 bg-term-paper/60 px-2.5 py-1.5 text-[11.5px] text-term-ink">
                        <span className="mr-2 text-term-red">{b.status}</span>
                        {b.url}
                      </p>
                    ))}
                  </div>
                </div>
              )}
              {duplicates.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[10px] uppercase tracking-wider text-term-amber">
                    duplicate content groups ({duplicates.length})
                  </p>
                  {duplicates.map((d) => (
                    <p key={d.fingerprint} className="rounded border border-term-line/70 bg-term-paper/60 px-2.5 py-1.5 text-[11.5px] text-term-muted">
                      {d.urls.join(" = ")}
                    </p>
                  ))}
                </div>
              )}
              {issues.length > 0 ? (
                <div>
                  <p className="mb-1.5 text-[10px] uppercase tracking-wider text-term-muted">
                    crawl issues ({issues.length})
                  </p>
                  {issues.map((iss, i) => (
                    <p key={i} className="rounded border border-term-line/70 bg-term-paper/60 px-2.5 py-1.5 text-[11.5px] text-term-ink">
                      {iss}
                    </p>
                  ))}
                </div>
              ) : (
                broken.length === 0 &&
                duplicates.length === 0 && (
                  <p className="py-6 text-center text-[12px] text-term-green">
                    clean run — no issues detected.
                  </p>
                )
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </TerminalWindow>
  );
}
