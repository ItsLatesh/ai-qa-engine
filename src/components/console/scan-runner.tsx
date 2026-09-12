import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useAction, useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ChevronDown, Loader2, Play, TerminalSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ScanResults } from "@/components/console/scan-results";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Prompt, StatusDot, TerminalWindow } from "@/components/terminal";

const MAX_PAGES = 30;

const DEPTH_OPTIONS = [1, 2, 3, 5] as const;
const PAGE_OPTIONS = [10, 30, 60, 100] as const;
const WORKER_OPTIONS = [2, 4, 8] as const;

const QUICK_TESTS = [
  {
    label: "orangehrm demo",
    url: "https://opensource-demo.orangehrmlive.com/web/index.php/auth/login",
    note: "Admin · admin123 (from env)",
  },
];

function ConfigSelect({
  label,
  value,
  onValueChange,
  options,
  disabled,
  suffix,
}: {
  label: string;
  value: number;
  onValueChange: (v: string) => void;
  options: readonly number[];
  disabled: boolean;
  suffix: string;
}) {
  return (
    <label className="flex items-center gap-2 text-[11px] text-term-faint">
      <span className="uppercase tracking-wider">{label}</span>
      <Select value={String(value)} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger className="h-8 w-[74px] rounded border-term-line bg-term-paper/80 px-2 font-mono text-[12px] text-term-ink">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded border-term-line bg-term-paper font-mono text-[12px]">
          {options.map((o) => (
            <SelectItem key={o} value={String(o)} className="font-mono text-[12px]">
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span>{suffix}</span>
    </label>
  );
}

export function ScanRunner() {
  const [target, setTarget] = useState("");
  const [maxDepth, setMaxDepth] = useState(3);
  const [maxPages, setMaxPages] = useState(30);
  const [workers, setWorkers] = useState(4);
  const [runningId, setRunningId] = useState<Id<"scans"> | null>(null);
  const [lastScanId, setLastScanId] = useState<Id<"scans"> | null>(null);
  const startScan = useMutation(api.scans.startScan);
  const runCrawl = useAction(api.crawl.runCrawl);
  const runningScan = useQuery(
    api.scans.getScan,
    runningId ? { scanId: runningId } : "skip",
  );
  const lastScan = useQuery(
    api.scans.getScan,
    !runningId && lastScanId ? { scanId: lastScanId } : "skip",
  );

  const handleRun = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = target.trim();
    if (!url || runningId) return;
    setLastScanId(null);
    try {
      const scanId = await startScan({ targetUrl: url, maxDepth, maxPages, workers });
      setRunningId(scanId);
      toast("Scan started", {
        description: `${url} · depth ${maxDepth} · max ${maxPages} pages · ${workers} workers`,
      });
      // Fire the real crawler; progress streams back through getScan.
      const summary = await runCrawl({ scanId, targetUrl: url });
      toast.success("Discovery complete", {
        description: `${summary.pages} pages · ${summary.flows} flows · ${summary.testCases} test cases · ${summary.coverage}% coverage`,
      });
      setRunningId(null);
      setLastScanId(scanId);
      setTarget("");
    } catch (err) {
      console.error(err);
      setRunningId(null);
      toast.error(err instanceof Error ? err.message : "Could not start the scan");
    }
  };

  const log = runningScan?.log ?? [];
  const pagesDone = runningScan?.pagesDiscovered ?? 0;
  const totalPages = runningScan?.totalPages ?? 0;
  const progress = runningScan
    ? Math.min(100, Math.round((pagesDone / Math.max(MAX_PAGES, totalPages)) * 100))
    : 0;

  return (
    <div className="space-y-4">
      <form onSubmit={handleRun} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <TerminalSquare className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-term-faint" />
          <Input
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="https://your-app.example.com"
            disabled={runningId !== null}
            className="h-10 rounded border-term-line bg-term-paper/80 pl-9 font-mono text-[13px]"
          />
        </div>
        <Button
          type="submit"
          disabled={runningId !== null || target.trim() === ""}
          className="gap-2 rounded border border-term-green bg-term-green px-4 text-[13px] text-primary-foreground hover:bg-term-green-bright"
        >
          {runningId ? (
            <>
              <Loader2 className="size-4 animate-spin" /> crawling…
            </>
          ) : (
            <>
              <Play className="size-4" /> run discovery
            </>
          )}
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded border border-term-line bg-term-paper/50 px-3 py-2.5">
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-term-amber">
          <ChevronDown className="size-3" /> crawl config
        </span>
        <ConfigSelect
          label="depth"
          value={maxDepth}
          onValueChange={(v) => setMaxDepth(Number(v))}
          options={DEPTH_OPTIONS}
          disabled={runningId !== null}
          suffix="levels"
        />
        <ConfigSelect
          label="pages"
          value={maxPages}
          onValueChange={(v) => setMaxPages(Number(v))}
          options={PAGE_OPTIONS}
          disabled={runningId !== null}
          suffix="max"
        />
        <ConfigSelect
          label="workers"
          value={workers}
          onValueChange={(v) => setWorkers(Number(v))}
          options={WORKER_OPTIONS}
          disabled={runningId !== null}
          suffix="parallel"
        />
      </div>

      {QUICK_TESTS.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.18em] text-term-faint">quick test</span>
          {QUICK_TESTS.map((q) => (
            <button
              key={q.label}
              type="button"
              disabled={runningId !== null}
              onClick={() => setTarget(q.url)}
              title={q.note}
              className={`rounded-sm border border-term-line bg-term-paper/70 px-2.5 py-1 font-mono text-[11px] text-term-ink transition-colors ${
                runningId !== null
                  ? "cursor-not-allowed opacity-50"
                  : "hover:border-term-green/40 hover:text-term-green"
              }`}
            >
              {q.label}
            </button>
          ))}
          <span className="font-mono text-[10.5px] text-term-faint">
            credentials from env (ORANGEHRM_USERNAME / ORANGEHRM_PASSWORD)
          </span>
        </div>
      )}

      <TerminalWindow
        title={`discovery — ${runningId ? "crawling in progress" : "idle"}`}
        status={
          runningId ? (
            <StatusDot tone="amber" label="crawling" pulse />
          ) : (
            <StatusDot tone="muted" label="standby" />
          )
        }
      >
        <div className="max-h-72 space-y-1 overflow-y-auto p-4 sm:p-5">
          {runningId ? (
            log.length > 0 ? (
              log.map((line, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex flex-wrap items-baseline gap-x-3 text-[12.5px] ${
                    line.includes("✗")
                      ? "text-term-red"
                      : line.includes("done —")
                        ? "text-term-green"
                        : line.includes("auth:") ||
                            line.includes("screenshots:") ||
                            line.includes("config:")
                          ? "text-term-amber"
                          : "text-term-muted"
                  }`}
                >
                  {line}
                </motion.p>
              ))
            ) : (
              <p className="flex items-center gap-2 text-term-muted">
                <Loader2 className="size-3.5 animate-spin" /> initializing crawler…
              </p>
            )
          ) : (
            <p className="text-term-muted">
              <Prompt>jantleqa discover --target &lt;url&gt;</Prompt>
              <span className="term-cursor" />
            </p>
          )}
        </div>
        <div className="border-t border-term-line/70 px-4 py-3 sm:px-5">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-term-faint">
            <span>
              {runningId ? `crawled ${pagesDone} page${pagesDone === 1 ? "" : "s"} · queue ${Math.max(0, totalPages - pagesDone)}` : "pipeline"}
            </span>
            <span>{runningId ? `${progress}%` : "0%"}</span>
          </div>
          <Progress value={progress} className="mt-2 h-1.5 bg-term-line [&>div]:bg-term-green" />
        </div>
      </TerminalWindow>

      {/* ---- Results of the last completed run ---- */}
      {!runningId && lastScan && lastScan.status === "completed" && (
        <ScanResults scan={lastScan} />
      )}

      {!runningId && (
        <p className="font-mono text-[11px] text-term-faint">
          tip: runs the real Discovery Engine (PRD Phase 1) — BFS crawl, dedupe, metadata & component
          extraction. Form-login targets use env credentials (FR-002) set in Keys / API keys. Completed
          runs also appear in the overview — open any run to review its artifacts.
        </p>
      )}
    </div>
  );
}
