import { motion } from "framer-motion";
import { ArrowRight, CornerDownRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Prompt, SectionHeader, StatusDot, TerminalWindow } from "@/components/terminal";
import {
  AGENTS,
  ARCHITECTURE_ASCII,
  BRAND,
  BRAND_TAGLINE,
  CODING_STANDARDS,
  DOD_PHASE_0,
  ERROR_STRATEGY,
  LOG_FIELDS,
  LOG_LEVELS,
  MODULES,
  MONOREPO_TREE,
  MISSION,
  PRINCIPLES_TICKER,
  STACK,
  TAGLINE,
  TARGET_USERS,
  VERSION,
  VISION,
} from "@/lib/spec-content";

/* ------------------------------------------------------------------ */
/* Small reveal helper                                                 */
/* ------------------------------------------------------------------ */

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay, ease: [0.21, 0.6, 0.35, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero terminal mock                                                  */
/* ------------------------------------------------------------------ */

const HERO_LINES: { tag: string; label: string; detail: string; tone: "green" | "amber" | "muted" }[] = [
  { tag: "01", label: "crawl", detail: "sitemap + link graph ......... 128 pages", tone: "green" },
  { tag: "02", label: "render", detail: "headless render ............. 128 / 128", tone: "green" },
  { tag: "03", label: "extract", detail: "DOM nodes ................... 4,204 nodes", tone: "green" },
  { tag: "04", label: "classify", detail: "UI components ............... 96 typed", tone: "green" },
  { tag: "05", label: "flows", detail: "user journeys ................ 42 found", tone: "green" },
  { tag: "06", label: "design", detail: "test cases ................... 310 drafted", tone: "green" },
  { tag: "07", label: "risk", detail: "priority ........... 0.82 · HIGH", tone: "amber" },
];

function HeroTerminal() {
  return (
    <TerminalWindow title="jantleqa discover — ~/workspace" status={<StatusDot tone="green" label="online" pulse />}>
      <div className="space-y-1.5 p-4 sm:p-5">
        <p className="text-term-ink">
          <Prompt>jantleqa discover --target https://store.example.com</Prompt>
        </p>
        {HERO_LINES.map((line, i) => (
          <motion.p
            key={line.tag}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.22, duration: 0.35 }}
            className="flex flex-wrap items-baseline gap-x-3 text-term-muted"
          >
            <span className="text-term-faint">[{line.tag}]</span>
            <span className="w-20 shrink-0 text-term-ink">{line.label}</span>
            <span className="truncate text-term-muted">{line.detail}</span>
            <span className={line.tone === "amber" ? "text-term-amber" : "text-term-green"}>
              {line.tone === "amber" ? "▲" : "✓"}
            </span>
          </motion.p>
        ))}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 + HERO_LINES.length * 0.22 + 0.2, duration: 0.35 }}
          className="pt-1 text-term-green"
        >
          ✔ discovery complete — artifacts persisted<span className="term-cursor" />
        </motion.p>
      </div>
    </TerminalWindow>
  );
}

/* ------------------------------------------------------------------ */
/* Landing                                                             */
/* ------------------------------------------------------------------ */

export default function Landing() {
  return (
    <div className="min-h-screen bg-background font-mono text-term-ink">
      {/* ============ Header ============ */}
      <header className="sticky top-0 z-40 border-b border-term-line/80 bg-background/85 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded border border-term-green/40 bg-term-green-wash font-mono text-[13px] font-bold text-term-green">
              &gt;_
            </span>
            <span className="text-sm font-semibold tracking-tight">
              {BRAND}
              <span className="ml-2 hidden text-[11px] font-normal text-term-muted sm:inline">
                {VERSION}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-[12px] text-term-muted md:flex">
            <a href="#modules" className="transition-colors hover:text-term-ink">modules</a>
            <a href="#architecture" className="transition-colors hover:text-term-ink">architecture</a>
            <a href="#monorepo" className="transition-colors hover:text-term-ink">monorepo</a>
            <a href="#agents" className="transition-colors hover:text-term-ink">agents</a>
            <a href="#spec" className="transition-colors hover:text-term-ink">spec</a>
          </nav>

          <Button asChild size="sm" className="gap-1.5 rounded border border-term-green/50 bg-term-green px-3 text-[12px] text-primary-foreground hover:bg-term-green-bright">
            <Link to="/auth">
              open console <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </header>

      {/* ============ Hero ============ */}
      <section className="terminal-grid relative border-b border-term-line/80">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
          <div>
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded border border-term-line bg-term-paper/70 px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-term-green">
                <StatusDot tone="green" label="jantleqa online" />
                <span className="text-term-faint">·</span>
                <span className="normal-case tracking-normal text-term-muted">vol 1 · phase 0</span>
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                {BRAND}<span className="term-cursor" />
              </h1>
              <p className="mt-4 font-mono text-[13px] uppercase tracking-[0.28em] text-term-amber">
                {BRAND_TAGLINE}
              </p>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-6 max-w-xl text-[13.5px] leading-relaxed text-term-muted">
                {TAGLINE}
              </p>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="gap-2 rounded border border-term-green bg-term-green px-5 text-[13px] text-primary-foreground hover:bg-term-green-bright">
                  <Link to="/auth">
                    Start scanning <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="gap-2 rounded border-term-line bg-term-paper/60 px-5 text-[13px] text-term-ink hover:bg-term-soft">
                  <a href="#spec">
                    <CornerDownRight className="size-4 text-term-amber" />
                    Read the SDS
                  </a>
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.32}>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-term-line/70 pt-6">
                {[
                  ["14", "modules"],
                  ["8", "specialist agents"],
                  ["0", "hardcoded values"],
                ].map(([n, l]) => (
                  <div key={l}>
                    <dt className="text-2xl font-bold tracking-tight text-term-ink">{n}</dt>
                    <dd className="mt-1 text-[11px] uppercase tracking-wider text-term-muted">{l}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.2} className="lg:pl-2">
            <HeroTerminal />
            <p className="mt-3 text-right font-mono text-[11px] text-term-faint">
              deterministic pipeline · every artifact reviewable &amp; traceable
            </p>
          </Reveal>
        </div>
      </section>

      {/* ============ Mission strip ============ */}
      <section className="border-b border-term-line/80 bg-term-paper/60">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <SectionHeader
              index="§2"
              label="mission"
              title="What the engine is for"
              description="An AI-native QA platform that assists QA engineers rather than replacing them — running the full loop from understanding to shipped test assets."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="space-y-0 border-l border-term-line font-mono text-[13px]">
              {MISSION.map((item, i) => (
                <li key={item} className="group flex items-baseline gap-3 border-b border-term-line/60 py-2.5 last:border-b-0">
                  <span className="w-6 shrink-0 text-[11px] text-term-faint">0{i + 1}</span>
                  <span className="text-term-ink transition-colors group-hover:text-term-green">{item}</span>
                  <span className="ml-auto text-term-green opacity-0 transition-opacity group-hover:opacity-100">✓</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ============ Principles ticker ============ */}
      <div className="overflow-hidden border-b border-term-line/80 bg-term-soft/50 py-3">
        <div className="term-marquee">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
              {PRINCIPLES_TICKER.map((p) => (
                <span key={`${copy}-${p}`} className="mx-6 flex items-center gap-6 text-[11px] uppercase tracking-[0.22em] text-term-muted">
                  {p}
                  <span className="text-term-amber">▸</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ============ Modules ============ */}
      <section id="modules" className="scroll-mt-16 border-b border-term-line/80">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeader
              index="§4"
              label="product goals"
              title="Fourteen modules. One engine."
              description="Every capability the platform will ship, from the Discovery Engine that maps your app to the CI/CD integration that gates releases."
            />
          </Reveal>

          <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-term-line bg-term-line sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m, i) => (
              <Reveal key={m.id} delay={(i % 3) * 0.06}>
                <div className="group h-full bg-term-paper/80 p-5 transition-colors hover:bg-term-green-wash/60">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[11px] text-term-faint">[{m.id}]</span>
                    <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-term-green">
                      <span className="size-1.5 rounded-full bg-term-green" /> ok
                    </span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-bold tracking-tight text-term-ink transition-colors group-hover:text-term-green">
                    {m.name}
                  </h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-term-muted">{m.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Architecture ============ */}
      <section id="architecture" className="scroll-mt-16 border-b border-term-line/80 bg-term-paper/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeader
              index="§7"
              label="high-level architecture"
              title="Clean layers. Strict handoffs."
              description="Discovery, Intelligence and AI Services feed structured artifacts into a single orchestrator. Specialized agents never modify another agent's output directly."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <Reveal>
              <TerminalWindow title="architecture — jantleqa" status={<StatusDot tone="green" label="stable" />} bodyClassName="overflow-x-auto">
                <pre className="p-4 text-[11px] leading-[1.7] text-term-ink sm:p-5 sm:text-[12px]">{ARCHITECTURE_ASCII}</pre>
              </TerminalWindow>
            </Reveal>

            <div className="space-y-4">
              {[
                {
                  layer: "discovery",
                  title: "Understand the application",
                  body: "Crawler, storage and extractors build the application map — pages, components, forms and navigation — without touching production artifacts.",
                },
                {
                  layer: "intelligence + ai",
                  title: "Reason like a senior QA engineer",
                  body: "UI Analyzer and the Knowledge Base classify everything the crawler found. AI providers are pluggable: OpenAI, Anthropic, Gemini, Ollama.",
                },
                {
                  layer: "orchestrator → outputs",
                  title: "Review, then ship",
                  body: "The AI Orchestrator coordinates agents, Test Generator and Automation produce reviewable drafts, and Dashboard & Reports close the loop.",
                },
              ].map((item, i) => (
                <Reveal key={item.layer} delay={0.08 * i}>
                  <div className="rounded-md border border-term-line bg-term-paper/80 p-5">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-term-amber">{item.layer}</p>
                    <h3 className="mt-1.5 text-[14px] font-bold tracking-tight">{item.title}</h3>
                    <p className="mt-2 text-[12px] leading-relaxed text-term-muted">{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ Monorepo ============ */}
      <section id="monorepo" className="scroll-mt-16 border-b border-term-line/80">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeader
              index="§9"
              label="monorepo structure"
              title="One repository. Clear contracts."
              description="A modular monolith organized into apps and packages — every package with typed public interfaces, tests, examples and its own changelog."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
            <Reveal>
              <TerminalWindow title="tree — jantleqa" status={<StatusDot tone="green" label="pnpm workspaces" />} bodyClassName="overflow-x-auto">
                <pre className="p-4 text-[12px] leading-relaxed text-term-ink sm:p-5">{MONOREPO_TREE.join("\n")}</pre>
              </TerminalWindow>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-md border border-term-line bg-term-paper/80 p-6">
                <p className="text-[11px] uppercase tracking-[0.18em] text-term-green">package responsibilities</p>
                <ul className="mt-4 space-y-3 text-[12.5px] leading-relaxed text-term-muted">
                  {[
                    ["core", "shared interfaces and contracts everything depends on"],
                    ["crawler-engine", "navigation, queue, crawling, retries"],
                    ["analyzers + extractors", "business logic for understanding apps, DOM and component extraction"],
                    ["llm + prompts", "provider abstraction layer and version-controlled prompts"],
                    ["reporting + storage", "HTML / JSON / CSV / MD reports and artifact persistence"],
                    ["automation + plugins", "Playwright generation and optional extensions"],
                  ].map(([pkg, desc]) => (
                    <li key={pkg} className="flex gap-3">
                      <span className="w-32 shrink-0 text-term-ink">{pkg}</span>
                      <span>{desc}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border-t border-term-line/70 pt-4 text-[11.5px] text-term-faint">
                  Avoid service sprawl until scale requires it.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ Agents ============ */}
      <section id="agents" className="scroll-mt-16 border-b border-term-line/80 bg-term-paper/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeader
              index="§11"
              label="ai agent architecture"
              title="Specialists, not a generalist"
              description="Eight agents, each consuming structured artifacts and producing new structured artifacts — never mutating another agent's output."
            />
          </Reveal>

          <Reveal delay={0.08}>
            <TerminalWindow title="ps aux — jantleqa agents" status={<StatusDot tone="green" label="8 running" />} className="mt-12">
              <div className="divide-y divide-term-line/70">
                {AGENTS.map((agent, i) => (
                  <div key={agent.id} className="grid gap-1 px-4 py-3 transition-colors hover:bg-term-green-wash/50 sm:grid-cols-[1.2fr_auto_1fr] sm:items-baseline sm:gap-4 sm:px-5">
                    <span className="truncate text-[12.5px] text-term-ink">
                      <span className="mr-2 text-term-faint">{String(i + 1).padStart(2, "0")}</span>
                      {agent.id}
                    </span>
                    <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-term-green sm:justify-end">
                      <span className="size-1.5 rounded-full bg-term-green" /> ready
                    </span>
                    <span className="text-[12px] text-term-muted sm:text-right">{agent.role}</span>
                  </div>
                ))}
              </div>
            </TerminalWindow>
          </Reveal>
        </div>
      </section>

      {/* ============ Standards / Spec ============ */}
      <section id="spec" className="scroll-mt-16 border-b border-term-line/80">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeader
              index="§12–15"
              label="engineering standards"
              title="Production-ready code only"
              description="No proof-of-concept shortcuts. Strong typing, structured logging, graceful failure and a definition of done every phase must satisfy."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <Reveal>
              <TerminalWindow title="lint — coding standards" status={<StatusDot tone="green" label="enforced" />} className="h-full">
                <ul className="space-y-2.5 p-4 sm:p-5">
                  {CODING_STANDARDS.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[12px] leading-relaxed text-term-muted">
                      <span className="text-term-green">✓</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </TerminalWindow>
            </Reveal>

            <Reveal delay={0.08}>
              <TerminalWindow title="log — structured json" status={<StatusDot tone="amber" label="pino" />} className="h-full">
                <div className="p-4 sm:p-5">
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
                  <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-term-faint">every entry includes</p>
                  <ul className="mt-2.5 space-y-1.5 text-[12px] text-term-muted">
                    {LOG_FIELDS.map((f) => (
                      <li key={f} className="flex gap-2">
                        <span className="text-term-green">→</span> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </TerminalWindow>
            </Reveal>

            <Reveal delay={0.16}>
              <TerminalWindow title="errors — fail gracefully" status={<StatusDot tone="green" label="strategy" />} className="h-full">
                <ul className="space-y-2.5 p-4 sm:p-5">
                  {ERROR_STRATEGY.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[12px] leading-relaxed text-term-muted">
                      <span className="text-term-amber">◆</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </TerminalWindow>
            </Reveal>
          </div>

          {/* Definition of done */}
          <Reveal delay={0.1}>
            <TerminalWindow
              title="phase 0 — definition of done"
              status={<StatusDot tone="green" label={`${DOD_PHASE_0.length} / ${DOD_PHASE_0.length}`} />}
              className="mt-6"
              bodyClassName="bg-term-green-wash/40"
            >
              <div className="grid gap-x-8 gap-y-2.5 p-5 sm:grid-cols-2">
                {DOD_PHASE_0.map((d, i) => (
                  <p key={d} className="flex gap-3 text-[12px] leading-relaxed text-term-ink">
                    <span className="text-term-green">[x]</span>
                    <span>{d}</span>
                    {i === DOD_PHASE_0.length - 1 && <span className="term-cursor" />}
                  </p>
                ))}
              </div>
            </TerminalWindow>
          </Reveal>
        </div>
      </section>

      {/* ============ Stack ============ */}
      <section id="stack" className="scroll-mt-16 border-b border-term-line/80 bg-term-paper/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeader
              index="§6"
              label="technology strategy"
              title="Boring, proven foundations"
              description="2026 stack, chosen for reliability: strict TypeScript, Playwright, axe-core, Zod, Pino — and pluggable AI providers through a clean adapter layer."
            />
          </Reveal>

          <div className="mt-12 flex flex-wrap gap-2.5">
            {STACK.map((item, i) => (
              <Reveal key={item.name} delay={Math.min(i * 0.02, 0.3)}>
                <div className="group flex items-baseline gap-2.5 rounded border border-term-line bg-term-paper/80 px-3 py-2 transition-colors hover:border-term-green/50 hover:bg-term-green-wash/50">
                  <span className="text-[12.5px] font-semibold text-term-ink group-hover:text-term-green">{item.name}</span>
                  <span className="text-[10px] uppercase tracking-wider text-term-faint">{item.purpose}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="terminal-grid">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal>
            <TerminalWindow title="jantleqa init" status={<StatusDot tone="green" label="ready" pulse />}>
              <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-term-amber">your qa partner</p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Point it at your app.</h2>
                  <p className="mt-2 max-w-md text-[13px] leading-relaxed text-term-muted">
                    {VISION}
                  </p>
                </div>
                <div className="shrink-0">
                  <Button asChild size="lg" className="gap-2 rounded border border-term-green bg-term-green px-6 text-[13px] text-primary-foreground hover:bg-term-green-bright">
                    <Link to="/auth">
                      Open the console <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </TerminalWindow>
          </Reveal>
        </div>
      </section>

      {/* ============ Footer ============ */}
      <footer className="border-t border-term-line/80 bg-term-paper/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-10 text-[11.5px] text-term-muted sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            <span className="text-term-green">&gt;_</span> {BRAND} {VERSION} — your AI-native QA partner
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {TARGET_USERS.map((group) => (
              <span key={group.group} className="text-term-faint">
                {group.group.toLowerCase()}: {group.users.join(", ")}
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
