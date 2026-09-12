import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  Boxes,
  Eye,
  FlaskConical,
  GitBranch,
  LayoutGrid,
  Loader2,
  LogOut,
  ScrollText,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ScanResults } from "@/components/console/scan-results";
import { ScanRunner } from "@/components/console/scan-runner";
import { SpecViewer } from "@/components/console/spec-viewer";
import { SectionHeader, StatusDot, TerminalWindow } from "@/components/terminal";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import { AGENTS, VERSION } from "@/lib/spec-content";
import { cn } from "@/lib/utils";

type Scan = Doc<"scans">;

const NAV = [
  { id: "overview", label: "overview", icon: LayoutGrid },
  { id: "discovery", label: "discovery", icon: Boxes },
  { id: "agents", label: "agents", icon: GitBranch },
  { id: "spec", label: "spec", icon: ScrollText },
] as const;

function formatTime(t: number) {
  return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function StatusCell({ scan }: { scan: Scan }) {
  if (scan.status === "completed")
    return (
      <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-term-green">
        <span className="size-1.5 rounded-full bg-term-green" /> done
      </span>
    );
  if (scan.status === "failed")
    return (
      <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-term-red">
        <span className="size-1.5 rounded-full bg-term-red" /> failed
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-term-amber">
      <span className="size-1.5 animate-pulse rounded-full bg-term-amber" /> running
    </span>
  );
}

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const scans = useQuery(api.scans.listScans);
  const deleteScan = useMutation(api.scans.deleteScan);
  const [active, setActive] = useState<string>("overview");
  const [viewScanId, setViewScanId] = useState<Scan["_id"] | null>(null);
  const viewScan = useQuery(
    api.scans.getScan,
    viewScanId ? { scanId: viewScanId } : "skip",
  );

  const completed = useMemo(() => (scans ?? []).filter((s) => s.status === "completed"), [scans]);

  const totals = useMemo(() => {
    const base = { pages: 0, flows: 0, tests: 0, issues: 0 };
    const agg = completed.reduce(
      (acc, s) => ({
        pages: acc.pages + (s.pagesDiscovered ?? 0),
        flows: acc.flows + (s.flowsFound ?? 0),
        tests: acc.tests + (s.testCases ?? 0),
        issues: acc.issues + (s.issuesFound ?? 0),
      }),
      base,
    );
    const coverage = completed.length
      ? Math.round(completed.reduce((acc, s) => acc + (s.coverage ?? 0), 0) / completed.length)
      : null;
    return { ...agg, coverage, runs: completed.length };
  }, [completed]);

  /* Scroll-spy: highlight the section currently in view. */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleDelete = async (id: Scan["_id"]) => {
    try {
      await deleteScan({ scanId: id });
      if (viewScanId === id) setViewScanId(null);
      toast.success("Run deleted");
    } catch (err) {
      console.error(err);
      toast.error("Could not delete the run");
    }
  };

  const statTiles = [
    { label: "pages mapped", value: totals.runs ? totals.pages.toLocaleString() : "--", accent: "text-term-ink" },
    { label: "flows found", value: totals.runs ? totals.flows.toLocaleString() : "--", accent: "text-term-ink" },
    { label: "test cases", value: totals.runs ? totals.tests.toLocaleString() : "--", accent: "text-term-ink" },
    { label: "coverage", value: totals.runs ? `${totals.coverage}%` : "--", accent: totals.coverage !== null && totals.coverage >= 75 ? "text-term-green" : totals.coverage !== null ? "text-term-amber" : "text-term-ink" },
  ];

  return (
    <div className="min-h-screen bg-background font-mono text-term-ink">
      {/* ============ Header ============ */}
      <header className="sticky top-0 z-40 border-b border-term-line/80 bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 text-left"
            aria-label="Back to landing"
          >
            <span className="flex size-7 items-center justify-center rounded border border-term-green/40 bg-term-green-wash text-[13px] font-bold text-term-green">
              &gt;_
            </span>
            <span className="text-sm font-semibold tracking-tight">
              JantleQA.ai
              <span className="ml-2 hidden text-[11px] font-normal text-term-muted sm:inline">
                ~/console · {VERSION}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-3">
            <StatusDot tone="green" label="connected" pulse className="hidden sm:inline-flex" />
            <span className="hidden max-w-40 truncate border border-term-line bg-term-paper/70 px-2 py-1 text-[11px] text-term-muted md:inline-block">
              operator@{user?.email?.split("@")[0] ?? "guest"}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="gap-1.5 rounded border-term-line bg-term-paper/60 text-[12px] text-term-ink hover:bg-term-soft"
            >
              <LogOut className="size-3.5" /> sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 py-8 sm:px-6">
        {/* ============ Sidebar ============ */}
        <aside className="hidden w-44 shrink-0 lg:block">
          <nav className="sticky top-24 space-y-1">
            <p className="px-2 pb-2 text-[10px] uppercase tracking-[0.2em] text-term-faint">engine console</p>
            {NAV.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={cn(
                    "flex items-center gap-2.5 rounded px-2 py-1.5 text-[12.5px] transition-colors",
                    isActive
                      ? "bg-term-green-wash text-term-green"
                      : "text-term-muted hover:bg-term-soft hover:text-term-ink",
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                  {isActive && <span className="ml-auto text-term-green">▸</span>}
                </a>
              );
            })}
            <div className="mt-6 rounded border border-term-line bg-term-paper/70 p-3">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-term-green">
                <ShieldCheck className="size-3" /> phase 0
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-term-muted">
                foundation locked — spec is the single source of truth.
              </p>
            </div>
          </nav>
        </aside>

        {/* ============ Main ============ */}
        <main className="min-w-0 flex-1 space-y-16 pb-20">
          {/* ---- Overview ---- */}
          <section id="overview" className="scroll-mt-20">
            <SectionHeader
              index="§01"
              label="overview"
              title={`Workspace${user?.name ? ` — ${user.name}` : ""}`}
              description="Discovery runs, engine health and coverage at a glance. Every scan is persisted and traceable."
            />
            <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-term-line bg-term-line lg:grid-cols-4">
              {statTiles.map((t) => (
                <div key={t.label} className="bg-term-paper/80 p-5">
                  <p className="text-[10.5px] uppercase tracking-wider text-term-faint">{t.label}</p>
                  <p className={cn("mt-2 text-2xl font-bold tracking-tight sm:text-3xl", t.accent)}>{t.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <TerminalWindow title="engine — pipeline status" status={<StatusDot tone="green" label="all online" />}>
                <div className="divide-y divide-term-line/70">
                  {[
                    ["discovery", "crawler · storage · extractors", "online"],
                    ["intelligence", "ui analyzer · knowledge base", "online"],
                    ["ai services", "test generator · automation", "online"],
                    ["orchestrator", "8 agents · event bus · reports", "online"],
                  ].map(([layer, parts, state]) => (
                    <div key={layer} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                      <div className="min-w-0">
                        <p className="text-[12.5px] text-term-ink">{layer}</p>
                        <p className="truncate text-[11px] text-term-faint">{parts}</p>
                      </div>
                      <span className="flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-wider text-term-green">
                        <span className="size-1.5 rounded-full bg-term-green" /> {state}
                      </span>
                    </div>
                  ))}
                </div>
              </TerminalWindow>

              <TerminalWindow
                title="recent runs — ~/.jantleqa/runs"
                status={
                  <StatusDot tone={scans === undefined ? "amber" : scans.length ? "green" : "muted"} label={scans === undefined ? "loading" : scans.length ? "history" : "empty"} />
                }
                bodyClassName="p-0"
              >
                {scans === undefined ? (
                  <div className="flex items-center justify-center gap-2 px-4 py-10 text-term-muted">
                    <Loader2 className="size-4 animate-spin" /> reading runs…
                  </div>
                ) : scans.length === 0 ? (
                  <p className="px-5 py-10 text-center text-[12.5px] text-term-muted">
                    no runs yet — launch your first discovery below.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-[10px] uppercase tracking-wider text-term-faint">run</TableHead>
                        <TableHead className="text-[10px] uppercase tracking-wider text-term-faint">target</TableHead>
                        <TableHead className="text-[10px] uppercase tracking-wider text-term-faint">status</TableHead>
                        <TableHead className="text-right text-[10px] uppercase tracking-wider text-term-faint">cov</TableHead>
                        <TableHead className="text-right text-[10px] uppercase tracking-wider text-term-faint">risk</TableHead>
                        <TableHead className="w-16" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {scans.slice(0, 6).map((scan, i) => (
                        <TableRow key={scan._id} className="hover:bg-term-green-wash/40">
                          <TableCell className="text-[11px] text-term-faint">
                            {formatTime(scan.startedAt)} #{scans.length - i}
                          </TableCell>
                          <TableCell className="max-w-44 truncate text-[12px] text-term-ink" title={scan.targetUrl}>
                            {scan.targetUrl.replace(/^https?:\/\//, "")}
                          </TableCell>
                          <TableCell>
                            <StatusCell scan={scan} />
                          </TableCell>
                          <TableCell className="text-right text-[12px] text-term-muted">
                            {scan.status === "completed" && scan.coverage !== undefined ? `${scan.coverage}%` : "—"}
                          </TableCell>
                          <TableCell className="text-right text-[12px]">
                            {scan.status === "completed" && scan.riskScore !== undefined ? (
                              <span className={scan.riskScore > 0.6 ? "text-term-amber" : "text-term-green"}>{scan.riskScore}</span>
                            ) : (
                              "—"
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {scan.status === "completed" && (
                                <button
                                  type="button"
                                  onClick={() => setViewScanId(scan._id)}
                                  className={cn(
                                    "rounded p-1 transition-colors",
                                    viewScanId === scan._id
                                      ? "text-term-green"
                                      : "text-term-faint hover:text-term-green",
                                  )}
                                  aria-label={`View artifacts of run ${formatTime(scan.startedAt)}`}
                                  title="View artifacts"
                                >
                                  <Eye className="size-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDelete(scan._id)}
                                className="rounded p-1 text-term-faint transition-colors hover:text-term-red"
                                aria-label={`Delete run ${formatTime(scan.startedAt)}`}
                                title="Delete run"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </TerminalWindow>
            </div>

            {/* ---- Selected run artifacts ---- */}
            {viewScan && (
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="truncate font-mono text-[12px] text-term-muted">
                    viewing run — {viewScan.targetUrl.replace(/^https?:\/\//, "")}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setViewScanId(null)}
                    className="rounded border-term-line bg-term-paper/60 text-[11px] text-term-muted hover:bg-term-soft"
                  >
                    close
                  </Button>
                </div>
                <ScanResults scan={viewScan} />
              </div>
            )}
          </section>

          {/* ---- Discovery ---- */}
          <section id="discovery" className="scroll-mt-20">
            <SectionHeader
              index="§02"
              label="discovery engine"
              title="Map an application"
              description="Point the engine at any web app. It crawls, renders, extracts, classifies, discovers flows and drafts test cases — then persists the run to your workspace."
            />
            <div className="mt-8">
              <ScanRunner />
            </div>
          </section>

          {/* ---- Agents ---- */}
          <section id="agents" className="scroll-mt-20">
            <SectionHeader
              index="§03"
              label="ai agent architecture"
              title="Eight specialists, one orchestrator"
              description="Each agent consumes structured artifacts and produces new structured artifacts. No agent mutates another's output — every decision stays reviewable."
            />
            <TerminalWindow title="ps aux — engine agents" status={<StatusDot tone="green" label="8 running" />} className="mt-8" bodyClassName="p-0">
              <div className="divide-y divide-term-line/70">
                {AGENTS.map((agent, i) => (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.04 }}
                    className="grid gap-1 px-4 py-3 transition-colors hover:bg-term-green-wash/40 sm:grid-cols-[1.2fr_auto_1fr] sm:items-baseline sm:gap-4 sm:px-5"
                  >
                    <span className="truncate text-[12.5px] text-term-ink">
                      <span className="mr-2 text-term-faint">{String(i + 1).padStart(2, "0")}</span>
                      {agent.id}
                    </span>
                    <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-term-green sm:justify-end">
                      <span className="size-1.5 rounded-full bg-term-green" /> ready
                    </span>
                    <span className="text-[12px] text-term-muted sm:text-right">{agent.role}</span>
                  </motion.div>
                ))}
              </div>
            </TerminalWindow>
            <p className="mt-4 flex items-center gap-2 font-mono text-[11.5px] text-term-faint">
              <FlaskConical className="size-3.5 text-term-amber" />
              AI assists decisions — it never silently modifies production artifacts.
            </p>
          </section>

          {/* ---- Spec ---- */}
          <section id="spec" className="scroll-mt-20">
            <SectionHeader
              index="§04"
              label="software design specification"
              title="Volume 1 — Foundation & Discovery Engine"
              description="Phase 0 · Part 1, the single source of truth this platform is built from. Every section is version-controlled and reviewable."
            />
            <div className="mt-8">
              <SpecViewer />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
