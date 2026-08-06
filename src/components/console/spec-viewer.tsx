import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ACS_ARTIFACT_FIELDS,
  ACS_DEPENDENCY_RULES,
  ACS_DI,
  ACS_ERROR_CATEGORIES,
  ACS_EVENTS,
  ACS_LOG_FIELDS,
  ACS_MODULE_TEMPLATE,
  ACS_NAMING,
  ACS_PHILOSOPHY,
  ACS_PURPOSE,
  ACS_RESPONSIBILITIES,
  ACS_STRUCTURE,
  ACS_STRUCTURE_RULE,
  ADR,
  ADRS,
  AGENTS,
  ARCHITECTURE_ASCII,
  CODING_STANDARDS,
  DOD_PHASE_0,
  ERROR_STRATEGY,
  LOG_FIELDS,
  LOG_LEVELS,
  MISSION,
  MODULES,
  MONOREPO_TREE,
  P1_ACCEPTANCE,
  P1_CONFIG,
  P1_DOD,
  P1_FR,
  P1_MODULES,
  P1_NFR,
  P1_OBJECTIVES,
  P1_OUT_OF_SCOPE,
  P1_OUTPUTS,
  P1_RISKS,
  P1_SUCCESS,
  P1_SUMMARY,
  PRINCIPLES_TICKER,
  S1_ACCEPTANCE,
  S1_ARCHITECTURE,
  S1_BACKEND_LAYERS,
  S1_CI_FAIL_FAST,
  S1_CI_STAGES,
  S1_CONTAINERS,
  S1_DB_MIGRATIONS,
  S1_DB_TABLES,
  S1_DOCS,
  S1_DOD,
  S1_ENV_FILES,
  S1_ENV_VARS,
  S1_ERROR_RESPONSE,
  S1_ERROR_SCOPE,
  S1_GOAL,
  S1_HEALTH,
  S1_HEALTH_RESPONSE,
  S1_LOG_FIELDS,
  S1_LOG_FORMAT,
  S1_MAKE,
  S1_MINIO_BUCKETS,
  S1_MINIO_VERSIONING,
  S1_OBJECTIVE,
  S1_OBSERVABILITY,
  S1_QDRANT_COLLECTIONS,
  S1_QDRANT_NOTE,
  S1_RABBITMQ_DLQ,
  S1_RABBITMQ_QUEUES,
  S1_RABBITMQ_RETRY,
  S1_REDIS,
  S1_REPO_TREE,
  S1_SECURITY,
  S1_SHARED,
  S1_STACK,
  S1_STANDARDS,
  S1_STARTUP,
  S1_TESTING,
  S1_VSCODE_EXTENSIONS,
  S1_VSCODE_FILES,
  STACK,
  TARGET_USERS,
  VISION,
} from "@/lib/spec-content";

const NEXT_PART_2 = [
  "C4 Architecture (Context, Container, Component)",
  "Domain model",
  "Event bus design",
  "Plugin contracts",
  "Shared data models",
  "MCP integration strategy",
  "AI provider abstraction",
  "Security architecture",
  "Observability architecture",
  "Configuration system",
];

const NEXT_PART_3 = [
  "Git workflow & branching strategy",
  "ADR templates & review checklist",
  "Release process & semantic versioning",
  "CI quality gates & testing strategy",
  "Performance standards",
  "Open-source governance",
];

function PanelLabel({ index, title }: { index: string; title: string }) {
  return (
    <span className="flex items-baseline gap-3">
      <span className="text-[11px] text-term-faint">{index}</span>
      <span className="font-mono text-[13px] font-semibold tracking-tight text-term-ink">{title}</span>
    </span>
  );
}

function PriorityBadge({ priority }: { priority: "Critical" | "High" | "Medium" }) {
  const tone =
    priority === "Critical"
      ? "border-term-red/30 bg-term-red-wash text-term-red"
      : priority === "High"
        ? "border-term-amber/30 bg-term-amber-wash text-term-amber"
        : "border-term-line bg-term-paper text-term-muted";
  return (
    <span className={`shrink-0 rounded-sm border px-1.5 py-0.5 text-[9.5px] uppercase tracking-wider ${tone}`}>
      {priority}
    </span>
  );
}

function AdrCard({ adr }: { adr: ADR }) {
  return (
    <div className="rounded border border-term-line/70 bg-term-paper/60 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-term-amber">{adr.id}</span>
        <span className="text-[12.5px] font-semibold text-term-ink">{adr.title}</span>
        <span className="ml-auto rounded-sm border border-term-green/30 bg-term-paper px-1.5 py-0.5 text-[9.5px] uppercase tracking-wider text-term-green">
          {adr.status}
        </span>
      </div>
      <p className="mt-2 text-[11.5px] leading-relaxed text-term-muted">
        <span className="text-term-faint">context — </span>
        {adr.context.join(" ")}
      </p>
      <div className="mt-1.5 space-y-0.5 text-[11.5px] leading-relaxed text-term-ink">
        <span className="text-term-faint">decision — </span>
        {adr.decision.map((d, i) => (
          <span key={i} className="block">
            · {d}
          </span>
        ))}
      </div>
      {adr.benefits && (
        <p className="mt-1.5 text-[11.5px] text-term-muted">
          <span className="text-term-green">benefits — </span>
          {adr.benefits.join(" · ")}
        </p>
      )}
      {adr.risks && (
        <p className="mt-1 text-[11.5px] text-term-muted">
          <span className="text-term-amber">risks — </span>
          {adr.risks.join(" · ")}
        </p>
      )}
      {adr.alternatives && (
        <p className="mt-1 text-[11px] text-term-faint">
          <span className="text-term-faint">alternatives considered — </span>
          {adr.alternatives.join(" · ")}
        </p>
      )}
    </div>
  );
}

export function SpecViewer() {
  return (
    <div className="space-y-6">
      {/* ---------- Volume 1 · Phase 0 ---------- */}
      <div className="overflow-hidden rounded-md border border-term-line bg-term-paper/70">
        <Accordion type="single" collapsible defaultValue="item-1" className="px-5">
          <AccordionItem value="item-1" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="01" title="Vision & Mission" />
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-[12.5px] leading-relaxed text-term-muted">{VISION}</p>
              <ul className="space-y-1.5">
                {MISSION.map((m, i) => (
                  <li key={m} className="flex gap-3 text-[12.5px] text-term-ink">
                    <span className="text-term-green">✓</span> {m}
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-2" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="02" title="Core Principles" />
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-2">
                {PRINCIPLES_TICKER.map((p) => (
                  <span key={p} className="rounded-sm border border-term-line bg-term-paper px-2.5 py-1 text-[11px] uppercase tracking-wider text-term-muted">
                    {p}
                  </span>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-3" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="03" title="Product Goals" />
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-2 sm:grid-cols-2">
                {MODULES.map((m) => (
                  <div key={m.id} className="flex gap-3 rounded border border-term-line/70 bg-term-paper/60 p-3">
                    <span className="text-[11px] text-term-faint">[{m.id}]</span>
                    <div>
                      <p className="text-[12.5px] font-semibold text-term-ink">{m.name}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-term-muted">{m.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-4" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="04" title="Target Users" />
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {TARGET_USERS.map((group) => (
                  <div key={group.group}>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-term-amber">{group.group}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {group.users.map((u) => (
                        <span key={u} className="rounded-sm border border-term-line bg-term-paper px-2.5 py-1 text-[12px] text-term-ink">
                          {u}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-5" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="05" title="Technology Strategy" />
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-2">
                {STACK.map((s) => (
                  <span key={s.name} className="flex items-baseline gap-2 rounded-sm border border-term-line bg-term-paper px-2.5 py-1 text-[12px]">
                    <span className="font-semibold text-term-ink">{s.name}</span>
                    <span className="text-[10px] uppercase tracking-wider text-term-faint">{s.purpose}</span>
                  </span>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-6" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="06" title="High-Level Architecture" />
            </AccordionTrigger>
            <AccordionContent>
              <pre className="overflow-x-auto rounded border border-term-line bg-term-paper/60 p-4 text-[11px] leading-[1.7] text-term-ink">
                {ARCHITECTURE_ASCII}
              </pre>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-7" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="07" title="Monorepo Structure" />
            </AccordionTrigger>
            <AccordionContent>
              <pre className="overflow-x-auto rounded border border-term-line bg-term-paper/60 p-4 text-[12px] leading-relaxed text-term-ink">
                {MONOREPO_TREE.join("\n")}
              </pre>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-8" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="08" title="AI Agent Architecture" />
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-1.5">
                {AGENTS.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-baseline gap-x-3 text-[12.5px]">
                    <span className="w-44 shrink-0 text-term-ink">{a.id}</span>
                    <span className="text-term-muted">{a.role}</span>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-9" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="09" title="Engineering & Coding Standards" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">coding standards</p>
                <ul className="space-y-1.5">
                  {CODING_STANDARDS.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[12.5px] text-term-muted">
                      <span className="text-term-green">✓</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">logging levels</p>
                <div className="flex flex-wrap gap-1.5">
                  {LOG_LEVELS.map((level, i) => (
                    <span
                      key={level}
                      className={`rounded-sm border px-2 py-0.5 text-[10.5px] tracking-wider ${
                        i >= 4
                          ? "border-term-red/30 bg-term-red-wash text-term-red"
                          : i >= 3
                            ? "border-term-amber/30 bg-term-amber-wash text-term-amber"
                            : "border-term-line bg-term-paper text-term-muted"
                      }`}
                    >
                      {level}
                    </span>
                  ))}
                </div>
                <p className="mt-3 mb-1.5 text-[11px] uppercase tracking-[0.18em] text-term-faint">every entry includes</p>
                <p className="text-[12px] text-term-muted">{LOG_FIELDS.join(" · ")}</p>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">error handling strategy</p>
                <ul className="space-y-1.5">
                  {ERROR_STRATEGY.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[12.5px] text-term-muted">
                      <span className="text-term-amber">◆</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-10" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="10" title="Definition of Done — Phase 0" />
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-1.5">
                {DOD_PHASE_0.map((d) => (
                  <li key={d} className="flex gap-3 text-[12.5px] text-term-ink">
                    <span className="text-term-green">[x]</span> {d}
                  </li>
                ))}
              </ul>
              <div className="mt-5 rounded border border-term-amber/30 bg-term-amber-wash/60 p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-term-amber">what comes next — volume 1</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] text-term-faint">phase 0 · part 2</p>
                    <ul className="mt-1.5 space-y-1 text-[12px] text-term-muted">
                      {NEXT_PART_2.map((n) => (
                        <li key={n}>· {n}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[11px] text-term-faint">phase 0 · part 3</p>
                    <ul className="mt-1.5 space-y-1 text-[12px] text-term-muted">
                      {NEXT_PART_3.map((n) => (
                        <li key={n}>· {n}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* ---------- Phase 1 · Discovery Engine PRD ---------- */}
      <div className="overflow-hidden rounded-md border border-term-green/30 bg-term-paper/70">
        <Accordion type="single" collapsible defaultValue="p1-1" className="px-5">
          <AccordionItem value="p1-1" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="P1·1" title="Executive Summary" />
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-[12.5px] leading-relaxed text-term-muted">{P1_SUMMARY}</p>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">objectives</p>
                <ul className="space-y-1.5">
                  {P1_OBJECTIVES.map((o) => (
                    <li key={o} className="flex gap-3 text-[12.5px] text-term-ink">
                      <span className="text-term-green">✓</span> {o}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">success criteria</p>
                <ul className="space-y-1.5">
                  {P1_SUCCESS.map((s) => (
                    <li key={s} className="flex gap-3 text-[12.5px] text-term-ink">
                      <span className="text-term-amber">▸</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-term-red/20 bg-term-red-wash/40 p-3">
                <p className="mb-1.5 text-[11px] uppercase tracking-[0.18em] text-term-red">out of scope</p>
                <ul className="space-y-1 text-[12px] text-term-muted">
                  {P1_OUT_OF_SCOPE.map((o) => (
                    <li key={o}>· {o}</li>
                  ))}
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="p1-2" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="P1·2" title="Functional Requirements" />
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {P1_FR.map((fr) => (
                  <div key={fr.id} className="flex items-start gap-3 rounded border border-term-line/70 bg-term-paper/60 p-3">
                    <span className="w-14 shrink-0 text-[11px] text-term-faint">{fr.id}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-term-ink">{fr.title}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-term-muted">{fr.detail}</p>
                    </div>
                    <PriorityBadge priority={fr.priority} />
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="p1-3" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="P1·3" title="Non-Functional Requirements" />
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-2 sm:grid-cols-2">
                {P1_NFR.map((n) => (
                  <div key={n.name} className="flex gap-3 rounded border border-term-line/70 bg-term-paper/60 p-3">
                    <span className="w-28 shrink-0 text-[12px] font-semibold text-term-ink">{n.name}</span>
                    <span className="text-[11.5px] leading-relaxed text-term-muted">{n.detail}</span>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="p1-4" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="P1·4" title="Outputs & Modules" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">artifacts produced</p>
                <div className="flex flex-wrap gap-1.5">
                  {P1_OUTPUTS.map((o) => (
                    <span key={o} className="rounded-sm border border-term-line bg-term-paper px-2 py-0.5 text-[11px] text-term-muted">
                      {o}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">module breakdown</p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {P1_MODULES.map((m, i) => (
                    <span key={m} className="flex items-baseline gap-2 rounded border border-term-line/70 bg-term-paper/60 px-2.5 py-1.5 text-[11.5px]">
                      <span className="text-[10px] text-term-faint">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-term-ink">{m}</span>
                    </span>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="p1-5" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="P1·5" title="Configuration" />
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-2">
                {P1_CONFIG.map((c) => (
                  <span key={c} className="rounded-sm border border-term-line bg-term-paper px-2.5 py-1 text-[12px] text-term-ink">
                    {c}
                  </span>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="p1-6" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="P1·6" title="Acceptance Criteria" />
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-1.5">
                {P1_ACCEPTANCE.map((a) => (
                  <li key={a} className="flex gap-3 text-[12.5px] text-term-ink">
                    <span className="text-term-green">✓</span> {a}
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="p1-7" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="P1·7" title="Risks" />
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-2">
                {P1_RISKS.map((r) => (
                  <span key={r} className="rounded-sm border border-term-amber/25 bg-term-amber-wash/50 px-2.5 py-1 text-[12px] text-term-amber">
                    ⚠ {r}
                  </span>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="p1-8" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="P1·8" title="Definition of Done — Phase 1" />
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-1.5">
                {P1_DOD.map((d) => (
                  <li key={d} className="flex gap-3 text-[12.5px] text-term-ink">
                    <span className="text-term-green">[ ]</span> {d}
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-center gap-2 text-[11.5px] text-term-faint">
                <span className="size-1.5 rounded-full bg-term-green" /> status: implemented in this console — crawl
                runner, artifacts and reports are live in the discovery section.
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* ---------- Phase 1 · Engineering Governance (ADR + ACS) ---------- */}
      <div className="overflow-hidden rounded-md border border-term-amber/30 bg-term-paper/70">
        <Accordion type="single" collapsible className="px-5">
          <AccordionItem value="adr-1" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="ADR" title="Architecture Decision Records — 001–014" />
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-2">
                {ADRS.map((adr) => (
                  <AdrCard key={adr.id} adr={adr} />
                ))}
              </div>
              <p className="flex items-center gap-2 text-[11.5px] text-term-faint">
                <span className="size-1.5 rounded-full bg-term-green" /> status: all 14 decisions{" "}
                <span className="text-term-green">Accepted</span> — every future phase builds on these contracts.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="acs-1" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="ACS" title="AI Coding Specification — v1.0" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <p className="text-[12.5px] leading-relaxed text-term-muted">{ACS_PURPOSE}</p>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">engineering philosophy</p>
                <div className="flex flex-wrap gap-1.5">
                  {ACS_PHILOSOPHY.map((p) => (
                    <span key={p} className="rounded-sm border border-term-line bg-term-paper px-2 py-0.5 text-[11px] text-term-ink">
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">naming conventions</p>
                <div className="grid gap-1 sm:grid-cols-2">
                  {ACS_NAMING.map(([item, rule]) => (
                    <div key={item} className="flex justify-between gap-4 rounded border border-term-line/70 bg-term-paper/60 px-2.5 py-1.5 text-[11.5px]">
                      <span className="text-term-muted">{item}</span>
                      <span className="font-mono text-term-ink">{rule}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">project structure</p>
                <pre className="overflow-x-auto rounded border border-term-line bg-term-paper/60 p-4 text-[11.5px] leading-[1.7] text-term-ink">
                  {ACS_STRUCTURE.join("\n")}
                </pre>
                <p className="mt-2 text-[11.5px] text-term-amber">⚠ {ACS_STRUCTURE_RULE}</p>
              </div>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">dependency rules</p>
                <ul className="space-y-1.5">
                  {ACS_DEPENDENCY_RULES.map((d) => (
                    <li key={d} className="flex gap-2.5 text-[12.5px] text-term-muted">
                      <span className="text-term-amber">◆</span> {d}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11.5px] leading-relaxed text-term-muted">{ACS_DI}</p>
              </div>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">error categories</p>
                <div className="flex flex-wrap gap-1.5">
                  {ACS_ERROR_CATEGORIES.map((e) => (
                    <span key={e} className="rounded-sm border border-term-red/25 bg-term-red-wash/40 px-2 py-0.5 text-[11px] text-term-red">
                      {e}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">log fields</p>
                  <p className="text-[12px] text-term-muted">{ACS_LOG_FIELDS.join(" · ")}</p>
                </div>
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">immutable events</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ACS_EVENTS.map((e) => (
                      <span key={e} className="rounded-sm border border-term-line bg-term-paper px-2 py-0.5 text-[10.5px] text-term-muted">
                        {e}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">artifact envelope</p>
                <p className="text-[12px] text-term-muted">
                  every artifact carries: {ACS_ARTIFACT_FIELDS.join(" · ")}
                </p>
              </div>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">module template</p>
                <div className="flex flex-wrap gap-1.5">
                  {ACS_MODULE_TEMPLATE.map((d) => (
                    <span key={d} className="rounded-sm border border-term-line bg-term-paper px-2 py-0.5 text-[11px] text-term-muted">
                      src/{d}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">module responsibilities</p>
                <div className="space-y-2">
                  {ACS_RESPONSIBILITIES.map((r) => (
                    <div key={r.module} className="rounded border border-term-line/70 bg-term-paper/60 p-3">
                      <p className="text-[12.5px] font-semibold text-term-ink">{r.module}</p>
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-term-muted">
                        <span className="text-term-green">must — </span>
                        {r.must.join(" · ")}
                      </p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-term-muted">
                        <span className="text-term-red">must not — </span>
                        {r.mustNot.join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* ---------- Sprint 1 · Technical Implementation Spec ---------- */}
      <div className="overflow-hidden rounded-md border border-term-line bg-term-paper/70">
        <Accordion type="single" collapsible className="px-5">
          <AccordionItem value="s1-1" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="S1·1" title="Sprint Goal & Architecture" />
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-[12.5px] leading-relaxed text-term-muted">{S1_OBJECTIVE}</p>
              <p className="text-[12.5px] leading-relaxed text-term-ink">{S1_GOAL}</p>
              <pre className="overflow-x-auto rounded border border-term-line bg-term-paper/60 p-4 text-[11px] leading-[1.7] text-term-ink">
                {S1_ARCHITECTURE.join("\n")}
              </pre>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">required containers</p>
                <div className="flex flex-wrap gap-1.5">
                  {S1_CONTAINERS.map((c) => (
                    <span key={c} className="rounded-sm border border-term-line bg-term-paper px-2 py-0.5 text-[11px] text-term-ink">
                      {c}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[11.5px] text-term-muted">
                  startup — <span className="font-mono text-term-green">{S1_STARTUP}</span>
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="s1-2" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="S1·2" title="Repository Structure & Shared Packages" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <pre className="overflow-x-auto rounded border border-term-line bg-term-paper/60 p-4 text-[11.5px] leading-[1.7] text-term-ink">
                {S1_REPO_TREE.join("\n")}
              </pre>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">shared packages</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {S1_SHARED.map((p) => (
                    <div key={p.name} className="rounded border border-term-line/70 bg-term-paper/60 p-3">
                      <p className="text-[12.5px] font-semibold text-term-ink">packages/{p.name}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-term-muted">{p.contents.join(" · ")}</p>
                    </div>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="s1-3" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="S1·3" title="Technology Stack & Standards" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">stack by layer</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {S1_STACK.map((s) => (
                    <div key={s.group} className="rounded border border-term-line/70 bg-term-paper/60 p-3">
                      <p className="text-[12.5px] font-semibold text-term-ink">{s.group}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {s.items.map((i) => (
                          <span key={i} className="rounded-sm border border-term-line bg-term-paper px-1.5 py-0.5 text-[10.5px] text-term-muted">
                            {i}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">development standards</p>
                <div className="space-y-1.5">
                  {S1_STANDARDS.map((s) => (
                    <p key={s.area} className="text-[12px] text-term-muted">
                      <span className="font-semibold text-term-ink">{s.area}</span> — {s.tools.join(" · ")}
                    </p>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="s1-4" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="S1·4" title="Services & Configuration" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">environment files</p>
                <div className="flex flex-wrap gap-1.5">
                  {S1_ENV_FILES.map((f) => (
                    <span key={f} className="rounded-sm border border-term-line bg-term-paper px-2 py-0.5 font-mono text-[11px] text-term-ink">
                      {f}
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {S1_ENV_VARS.map((v) => (
                    <span key={v} className="rounded-sm border border-term-line bg-term-paper px-1.5 py-0.5 font-mono text-[10.5px] text-term-muted">
                      {v}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">database — postgres</p>
                  <div className="flex flex-wrap gap-1.5">
                    {S1_DB_TABLES.map((t) => (
                      <span key={t} className="rounded-sm border border-term-line bg-term-paper px-1.5 py-0.5 text-[10.5px] text-term-muted">
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[11.5px] text-term-muted">migrations: {S1_DB_MIGRATIONS}</p>
                </div>
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">redis</p>
                  <ul className="space-y-1 text-[11.5px] text-term-muted">
                    {S1_REDIS.map((r) => (
                      <li key={r}>· {r}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">rabbitmq</p>
                <div className="flex flex-wrap gap-1.5">
                  {S1_RABBITMQ_QUEUES.map((q) => (
                    <span key={q} className="rounded-sm border border-term-line bg-term-paper px-1.5 py-0.5 text-[10.5px] text-term-muted">
                      {q}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[11.5px] text-term-amber">⚠ {S1_RABBITMQ_DLQ}</p>
                <p className="text-[11.5px] text-term-muted">{S1_RABBITMQ_RETRY}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">minio buckets</p>
                  <div className="flex flex-wrap gap-1.5">
                    {S1_MINIO_BUCKETS.map((b) => (
                      <span key={b} className="rounded-sm border border-term-line bg-term-paper px-1.5 py-0.5 text-[10.5px] text-term-muted">
                        {b}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[11.5px] text-term-muted">{S1_MINIO_VERSIONING}</p>
                </div>
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">qdrant collections</p>
                  <div className="flex flex-wrap gap-1.5">
                    {S1_QDRANT_COLLECTIONS.map((c) => (
                      <span key={c} className="rounded-sm border border-term-line bg-term-paper px-1.5 py-0.5 text-[10.5px] text-term-muted">
                        {c}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[11.5px] text-term-faint">{S1_QDRANT_NOTE}</p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="s1-5" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="S1·5" title="Backend, Health & Resilience" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">api folder responsibilities</p>
                <div className="grid gap-1 sm:grid-cols-2">
                  {S1_BACKEND_LAYERS.map((l) => (
                    <div key={l.folder} className="flex justify-between gap-4 rounded border border-term-line/70 bg-term-paper/60 px-2.5 py-1.5 text-[11.5px]">
                      <span className="font-mono text-term-ink">{l.folder}</span>
                      <span className="text-term-muted">{l.responsibility}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">health endpoints</p>
                <ul className="space-y-1">
                  {S1_HEALTH.map((h) => (
                    <li key={h.path} className="flex flex-wrap items-baseline gap-x-3 text-[12px]">
                      <span className="font-mono text-term-green">{h.path}</span>
                      <span className="text-term-faint">→ {h.check}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11.5px] text-term-muted">
                  response — <span className="font-mono text-term-ink">{S1_HEALTH_RESPONSE}</span>
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">logging</p>
                  <p className="text-[12px] text-term-muted">every request: {S1_LOG_FIELDS.join(" · ")}</p>
                  <p className="mt-1 text-[11.5px] text-term-faint">format: {S1_LOG_FORMAT}</p>
                </div>
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">error handling</p>
                  <p className="text-[12px] text-term-muted">global middleware — {S1_ERROR_SCOPE.join(" · ")}</p>
                  <p className="mt-1 font-mono text-[11px] text-term-red">{S1_ERROR_RESPONSE.join(" · ")}</p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="s1-6" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="S1·6" title="Quality, CI/CD & Tooling" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">testing</p>
                  <div className="space-y-1">
                    {S1_TESTING.map((t) => (
                      <p key={t.area} className="text-[12px] text-term-muted">
                        <span className="font-semibold text-term-ink">{t.area}</span> — {t.tool}
                      </p>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">observability</p>
                  <ul className="space-y-1 text-[11.5px] text-term-muted">
                    {S1_OBSERVABILITY.map((o) => (
                      <li key={o}>· {o}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">make targets</p>
                <div className="flex flex-wrap gap-1.5">
                  {S1_MAKE.map((m) => (
                    <span key={m} className="rounded-sm border border-term-line bg-term-paper px-2 py-0.5 font-mono text-[11px] text-term-ink">
                      make {m}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">ci/cd — github actions</p>
                <ol className="space-y-1">
                  {S1_CI_STAGES.map((s, i) => (
                    <li key={s} className="flex gap-2.5 text-[12px] text-term-muted">
                      <span className="text-term-faint">{String(i + 1).padStart(2, "0")}</span> {s}
                    </li>
                  ))}
                </ol>
                <p className="mt-2 text-[11.5px] text-term-amber">⚠ {S1_CI_FAIL_FAST}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">documentation</p>
                  <ul className="space-y-1 text-[11.5px] text-term-muted">
                    {S1_DOCS.map((d) => (
                      <li key={d}>· {d}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">vs code + security</p>
                  <p className="text-[12px] text-term-muted">{S1_VSCODE_FILES.join(" · ")}</p>
                  <p className="mt-1 text-[11.5px] text-term-faint">extensions: {S1_VSCODE_EXTENSIONS.join(" · ")}</p>
                  <ul className="mt-2 space-y-1 text-[11.5px] text-term-muted">
                    {S1_SECURITY.map((s) => (
                      <li key={s}>· {s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="s1-7" className="border-term-line">
            <AccordionTrigger className="py-4 hover:no-underline">
              <PanelLabel index="S1·7" title="Acceptance Criteria & Definition of Done" />
            </AccordionTrigger>
            <AccordionContent className="space-y-5">
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">acceptance criteria</p>
                <ul className="space-y-1.5">
                  {S1_ACCEPTANCE.map((a, i) => (
                    <li key={a} className="flex gap-3 text-[12.5px] text-term-ink">
                      <span className="text-term-faint">{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="text-term-amber">[ ]</span> {a}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-term-green">definition of done</p>
                <ul className="space-y-1.5">
                  {S1_DOD.map((d) => (
                    <li key={d} className="flex gap-3 text-[12.5px] text-term-ink">
                      <span className="text-term-green">[ ]</span> {d}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-term-amber/30 bg-term-amber-wash/60 p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-term-amber">environment note</p>
                <p className="mt-2 text-[12px] leading-relaxed text-term-muted">
                  The Docker-service targets in this sprint (FastAPI, PostgreSQL, Redis, RabbitMQ, Qdrant, MinIO, Nginx,
                  Celery) are design-scoped for a real machine / CI runner — they cannot execute inside this in-browser
                  WebContainer. In this environment the platform foundation runs on Convex: auth, the discovery crawler,
                  artifact storage, and reports are already live in the console.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
