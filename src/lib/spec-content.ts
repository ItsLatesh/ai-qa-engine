/**
 * JantleQA.ai — built from the AI QA Engine 2026 SDS (Volume 1 · Part 1)
 * and the Phase 1 – Discovery Engine PRD (v1.0).
 *
 * Single source of truth for the platform content rendered across the
 * landing page and the authenticated console.
 */

export const VERSION = "v0.1.0";

/** Product brand. */
export const BRAND = "JantleQA.ai";

/** Product tagline. */
export const BRAND_TAGLINE = "Your QA partner";

/** One-line description of the platform (hero copy + meta description). */
export const TAGLINE =
  "Create an AI-native QA platform that can:  * Understand applications automatically. * Discover user journeys. * Build application knowledge. * Generate high-quality test assets. * Assist QA engineers rather than replace them. * Integrate seamlessly into modern engineering workflows. * Scale from small startups to enterprise applications.";

/** Flattened version of the tagline for <meta name="description">. */
export const META_DESCRIPTION =
  "An AI-native QA platform that understands applications automatically, discovers user journeys, builds application knowledge, generates high-quality test assets, assists QA engineers rather than replacing them, integrates seamlessly into modern engineering workflows, and scales from small startups to enterprise applications.";

/* ------------------------------------------------------------------ */
/* 4. Product goals                                                    */
/* ------------------------------------------------------------------ */

export interface Module {
  id: string;
  name: string;
  description: string;
  ready: boolean;
}

export const MODULES: Module[] = [
  { id: "01", name: "Discovery Engine", description: "Crawls any web app and builds an application map automatically.", ready: true },
  { id: "02", name: "UI Intelligence", description: "Classifies pages, components, forms and navigation patterns.", ready: true },
  { id: "03", name: "Flow Discovery", description: "Identifies navigation routes and end-to-end business workflows.", ready: true },
  { id: "04", name: "AI Test Design", description: "Reasons like a senior QA engineer to design comprehensive test cases.", ready: true },
  { id: "05", name: "Automation Generation", description: "Produces reviewable Playwright automation drafts.", ready: true },
  { id: "06", name: "Accessibility Analysis", description: "axe-core driven compliance checks against WCAG.", ready: true },
  { id: "07", name: "Responsive Analysis", description: "Viewport, breakpoint and layout regression checks.", ready: true },
  { id: "08", name: "Visual Regression", description: "Pixel and DOM-level diffing across releases.", ready: true },
  { id: "09", name: "API Intelligence", description: "Contract, payload and endpoint coverage analysis.", ready: true },
  { id: "10", name: "Coverage Analysis", description: "Finds the automation that is missing, not just what exists.", ready: true },
  { id: "11", name: "Risk Analysis", description: "Prioritizes testing effort by business risk.", ready: true },
  { id: "12", name: "AI Orchestrator", description: "Coordinates specialized agents through structured artifacts.", ready: true },
  { id: "13", name: "Dashboard", description: "Reports, observability and executive summaries.", ready: true },
  { id: "14", name: "CI/CD Integration", description: "Runs inside pipelines as code, gating releases.", ready: true },
];

/* ------------------------------------------------------------------ */
/* 11. AI agent architecture                                           */
/* ------------------------------------------------------------------ */

export interface Agent {
  id: string;
  name: string;
  role: string;
}

export const AGENTS: Agent[] = [
  { id: "discovery.agent", name: "Discovery Agent", role: "Builds the application map." },
  { id: "ui-intel.agent", name: "UI Intelligence Agent", role: "Classifies pages and components." },
  { id: "flow.agent", name: "Flow Agent", role: "Identifies navigation and business workflows." },
  { id: "test-design.agent", name: "Test Design Agent", role: "Creates comprehensive test cases." },
  { id: "automation.agent", name: "Automation Agent", role: "Produces Playwright automation drafts." },
  { id: "coverage.agent", name: "Coverage Agent", role: "Finds missing automation." },
  { id: "risk.agent", name: "Risk Agent", role: "Prioritizes testing effort." },
  { id: "reporting.agent", name: "Reporting Agent", role: "Produces dashboards and executive summaries." },
];

/* ------------------------------------------------------------------ */
/* 6. Technology strategy                                              */
/* ------------------------------------------------------------------ */

export interface StackItem {
  name: string;
  purpose: string;
}

export const STACK: StackItem[] = [
  { name: "Node.js LTS", purpose: "Runtime" },
  { name: "TypeScript", purpose: "Language · strict" },
  { name: "pnpm", purpose: "Package manager" },
  { name: "Playwright", purpose: "Automation" },
  { name: "axe-core", purpose: "Accessibility" },
  { name: "Zod", purpose: "Validation" },
  { name: "Pino", purpose: "Logging" },
  { name: "Vitest", purpose: "Testing" },
  { name: "Prettier", purpose: "Formatting" },
  { name: "ESLint", purpose: "Linting" },
  { name: "dotenv", purpose: "Configuration" },
  { name: "Commander", purpose: "CLI" },
  { name: "OpenTelemetry", purpose: "Observability" },
  { name: "OpenAI", purpose: "AI provider" },
  { name: "Anthropic", purpose: "AI provider" },
  { name: "Gemini", purpose: "AI provider" },
  { name: "Ollama", purpose: "AI provider · local" },
];

/* ------------------------------------------------------------------ */
/* 7. High-level architecture                                          */
/* ------------------------------------------------------------------ */

export const ARCHITECTURE_ASCII = `                   JANTLEQA ENGINE
                       |
  +-------------------+-------------------+
  |                   |                   |
  v                   v                   v
Discovery         Intelligence         AI Services
  |                   |                   |
  v                   v                   v
Crawler         UI Analyzer          Test Generator
  |                   |                   |
  v                   v                   v
Storage         Knowledge Base       Automation
  |                   |                   |
  +-------------------+-------------------+
                       |
                       v
                 AI Orchestrator
                       |
                       v
                Dashboard & Reports`;

/* ------------------------------------------------------------------ */
/* 9. Monorepo structure                                              */
/* ------------------------------------------------------------------ */

export const MONOREPO_TREE: string[] = [
  "ai-qa-engine/",
  "|-- apps/",
  "|   |-- crawler/",
  "|   |-- orchestrator/",
  "|   |-- dashboard/",
  "|   `-- cli/",
  "|-- packages/",
  "|   |-- core/              # shared interfaces & contracts",
  "|   |-- crawler-engine/    # navigation, queue, retries",
  "|   |-- analyzers/         # application understanding",
  "|   |-- extractors/        # DOM & component extraction",
  "|   |-- llm/               # provider abstraction layer",
  "|   |-- prompts/           # version-controlled prompts",
  "|   |-- storage/           # artifact persistence",
  "|   |-- reporting/         # HTML / JSON / CSV / MD",
  "|   |-- accessibility/     # axe-core integration",
  "|   |-- responsive/        # viewport analysis",
  "|   |-- automation/        # playwright generation",
  "|   |-- shared/            # utilities & types",
  "|   |-- events/            # event bus",
  "|   `-- plugins/           # optional extensions",
  "|-- output/",
  "|-- docs/",
  "|-- examples/",
  "|-- tests/",
  "|-- .github/",
  "`-- scripts/",
];

/* ------------------------------------------------------------------ */
/* 12–15. Engineering standards                                        */
/* ------------------------------------------------------------------ */

export const CODING_STANDARDS: string[] = [
  "TypeScript strict mode enabled everywhere",
  "No `any` unless formally justified",
  "Prefer immutable data",
  "async/await over promise chains",
  "Functions generally under 40 lines",
  "Classes have a single responsibility",
  "Public APIs documented with TSDoc",
  "Favor composition over inheritance",
];

export const LOG_LEVELS = [
  "TRACE",
  "DEBUG",
  "INFO",
  "WARN",
  "ERROR",
  "FATAL",
] as const;

export const LOG_FIELDS: string[] = [
  "Timestamp",
  "Correlation ID",
  "Module",
  "Action",
  "Duration",
  "Status",
  "Error details",
];

export const ERROR_STRATEGY: string[] = [
  "Fail gracefully",
  "Retry transient failures",
  "Continue processing independent tasks",
  "Produce detailed diagnostics",
  "Never lose artifacts to a single page failure",
];

export const DOD_PHASE_0: string[] = [
  "Architecture is documented",
  "Repository structure is finalized",
  "Coding standards are approved",
  "Plugin contracts are defined",
  "Shared interfaces are established",
  "Logging and configuration standards are documented",
  "AI provider abstraction is designed",
  "Contribution guidelines are written",
  "Review checklist is established",
  "All future phases build on this foundation without restructuring",
];

export const PRINCIPLES_TICKER = [
  "SOLID",
  "DRY",
  "KISS",
  "CLEAN ARCHITECTURE",
  "HEXAGONAL",
  "COMPOSITION > INHERITANCE",
  "SEPARATION OF CONCERNS",
  "DEPENDENCY INJECTION",
  "DOMAIN-DRIVEN DESIGN",
  "AI ASSISTS — NEVER SILENTLY MUTATES",
  "EVERY OUTPUT REVIEWABLE",
  "PROMPTS VERSION-CONTROLLED",
  "ARTIFACTS TRACEABLE",
  "PROVIDER-AGNOSTIC",
  "STRONG TYPING EVERYWHERE",
  "TESTABILITY FIRST",
];

/* ------------------------------------------------------------------ */
/* Vision / mission / users                                            */
/* ------------------------------------------------------------------ */

export const VISION =
  "Build the world's leading open-source AI-powered QA Engineering Platform capable of understanding any web application, reasoning like a Senior QA Engineer, generating enterprise-grade test assets, and continuously improving software quality throughout the SDLC.";

export const MISSION = [
  "Understand applications automatically",
  "Discover user journeys",
  "Build application knowledge",
  "Generate high-quality test assets",
  "Assist QA engineers rather than replace them",
  "Integrate seamlessly into modern engineering workflows",
  "Scale from small startups to enterprise applications",
];

export const TARGET_USERS = [
  { group: "Primary", users: ["QA Engineers", "SDETs", "QA Architects", "Automation Engineers"] },
  { group: "Secondary", users: ["Developers", "Tech Leads", "Engineering Managers", "Product Owners", "DevOps Engineers"] },
];

/* ================================================================== */
/* PHASE 1 — DISCOVERY ENGINE PRD (v1.0)                              */
/* ================================================================== */

export interface FR {
  id: string;
  title: string;
  detail: string;
  priority: "Critical" | "High" | "Medium";
}

export const P1_SUMMARY =
  "The Discovery Engine is the foundation of JantleQA.ai. Its responsibility is to automatically crawl a web application and build a structured understanding of it — pages, navigation, user flows, components, forms, buttons, inputs, tables, modals, accessibility metadata, responsive metadata and application relationships. Unlike a traditional web crawler, it understands the application from a QA perspective. The output becomes the input for all later phases. No AI reasoning is introduced during this phase.";

export const P1_OBJECTIVES = [
  "Automatically understand any web application",
  "Generate structured machine-readable artifacts",
  "Provide reusable application knowledge",
  "Support enterprise applications",
  "Produce deterministic outputs",
  "Be AI-ready",
];

export const P1_SUCCESS = [
  "Automatically crawl a target URL",
  "Generate an Application Map",
  "Generate a Sitemap, Flow Map and Navigation Graph",
  "Capture screenshots",
  "Build a Component Inventory and Page Inventory",
  "Emit JSON and HTML reports without manual intervention",
];

export const P1_OUT_OF_SCOPE = [
  "Generate Playwright tests",
  "Generate AI test cases",
  "Modify applications",
  "Execute business transactions",
  "Load and security testing",
  "Full accessibility audits (beyond metadata extraction)",
];

export const P1_FR: FR[] = [
  { id: "FR-001", title: "Accept URL", detail: "Input https://example.com, start crawling.", priority: "Critical" },
  { id: "FR-002", title: "Authentication", detail: "Username/password, bearer token, cookie, custom headers, session & local storage. Future: OAuth, SSO, MFA.", priority: "High" },
  { id: "FR-003", title: "Crawl Strategy", detail: "Breadth-first and depth-first, configurable.", priority: "High" },
  { id: "FR-004", title: "Internal Link Discovery", detail: "Menus, buttons, anchors, router links, SPA and dynamic navigation.", priority: "Critical" },
  { id: "FR-005", title: "Duplicate Detection", detail: "Never crawl identical URLs twice. Normalize trailing slashes, query strings (configurable), fragments, casing.", priority: "Critical" },
  { id: "FR-006", title: "Screenshot Capture", detail: "Desktop, tablet, mobile PNGs with consistent naming.", priority: "High" },
  { id: "FR-007", title: "Extract Metadata", detail: "Title, description, keywords, canonical, language, Open Graph, Twitter cards, viewport, charset, robots.", priority: "Critical" },
  { id: "FR-008", title: "Extract Components", detail: "Buttons, inputs, dropdowns, checkboxes, radios, textareas, tables, cards, images, videos, iframes, nav, sidebar, footer, header, tabs, accordions, modals, dialogs, tooltips, notifications, pagination, search, uploads, date pickers, custom components, shadow DOM.", priority: "Critical" },
  { id: "FR-009", title: "Forms", detail: "Action, method, validation, required, placeholder, label, min/max length, regex, input type, autocomplete, readonly, disabled.", priority: "Critical" },
  { id: "FR-010", title: "Buttons", detail: "Text, type, id, class, role, aria-label, disabled, visible, clickable.", priority: "High" },
  { id: "FR-011", title: "Tables", detail: "Headers, rows, sorting, filtering, pagination.", priority: "High" },
  { id: "FR-012", title: "Navigation", detail: "Navbar, sidebar, breadcrumb, footer links, drawer, menus, nested menus.", priority: "High" },
  { id: "FR-013", title: "Application Map", detail: "Page relationships, navigation graph, component graph, URL graph.", priority: "Critical" },
  { id: "FR-014", title: "Logs", detail: "Every action logged with timestamp, duration, status, URL, module, correlation ID.", priority: "High" },
  { id: "FR-015", title: "Reporting", detail: "JSON, HTML, Markdown and CSV summary generation.", priority: "High" },
];

export const P1_NFR = [
  { name: "Performance", detail: "Support 1000+ pages." },
  { name: "Memory", detail: "Avoid memory leaks." },
  { name: "Concurrency", detail: "Configurable workers." },
  { name: "Reliability", detail: "Continue after failures." },
  { name: "Security", detail: "No credentials stored in logs." },
  { name: "Maintainability", detail: "Plugin architecture." },
  { name: "Extensibility", detail: "Every extractor replaceable." },
  { name: "Observability", detail: "Structured logs." },
];

export const P1_OUTPUTS = [
  "application-map.json",
  "crawl-summary.json",
  "sitemap.json",
  "navigation-map.json",
  "component-map.json",
  "page-inventory.json",
  "flow-seeds.json",
  "pages/",
  "screenshots/",
  "logs/",
  "reports/",
];

export const P1_MODULES = [
  "Crawler Engine",
  "Queue Manager",
  "Browser Manager",
  "Page Analyzer",
  "DOM Extractor",
  "Component Extractor",
  "Link Extractor",
  "Screenshot Service",
  "Storage Manager",
  "Configuration Manager",
  "Logger",
  "Reporter",
  "CLI",
  "Plugin Manager",
];

export const P1_CONFIG = [
  "Maximum Depth",
  "Maximum Pages",
  "Headless",
  "Timeout",
  "Retries",
  "Concurrency",
  "Viewport",
  "Authentication",
  "Include Routes",
  "Exclude Routes",
  "Screenshot Quality",
];

export const P1_ACCEPTANCE = [
  "Crawl an application automatically",
  "Avoid duplicate pages",
  "Capture screenshots",
  "Extract supported UI elements",
  "Produce an application map",
  "Generate a sitemap",
  "Save structured JSON artifacts",
  "Produce reports",
  "Handle crawl failures gracefully",
  "Be configurable without code changes",
];

export const P1_RISKS = [
  "Infinite navigation loops",
  "Authentication expiry",
  "Dynamic SPAs",
  "Lazy-loaded components",
  "Virtualized lists",
  "Large applications",
  "Client-side routing",
  "Protected routes",
];

export const P1_DOD = [
  "All functional requirements implemented",
  "Unit tests for every core module",
  "Integration tests covering crawling scenarios",
  "Configuration documented",
  "CLI commands documented",
  "JSON schemas validated",
  "Sample reports generated",
  "Code passes linting, formatting, and CI",
  "Documentation updated",
  "Performance validated on 500–1000 page applications",
  "Architecture review completed",
];

/* ================================================================== */
/* ADR — ARCHITECTURE DECISION RECORDS (Phase 1 · Discovery Engine)   */
/* ================================================================== */

export interface ADR {
  id: string;
  title: string;
  status: "Accepted";
  context: string[];
  decision: string[];
  benefits?: string[];
  risks?: string[];
  alternatives?: string[];
}

export const ADRS: ADR[] = [
  {
    id: "ADR-001",
    title: "Use a Monorepo Architecture",
    status: "Accepted",
    context: [
      "JantleQA.ai consists of multiple applications: CLI, Discovery Engine, Dashboard, AI Orchestrator, Plugin SDK and Reporting Engine.",
      "These components share types, models, utilities, configurations and interfaces.",
      "Managing them in separate repositories would increase duplication and versioning complexity.",
    ],
    decision: [
      "Use a pnpm Workspace Monorepo.",
      "Repository layout: apps/, packages/, docs/, examples/, scripts/, .github/.",
    ],
    benefits: ["Shared packages", "Easier refactoring", "Unified CI/CD", "Version consistency", "Better contributor experience"],
    risks: ["Larger repository", "Slightly steeper onboarding"],
    alternatives: ["Multiple repositories", "Nx", "Turborepo"],
  },
  {
    id: "ADR-002",
    title: "Use TypeScript",
    status: "Accepted",
    context: [
      "The platform contains AI, browser automation, an event bus, a plugin SDK and large JSON models.",
      "Type safety is critical at every layer.",
    ],
    decision: [
      "The entire project must use TypeScript with strict mode enabled.",
      "Rules: no implicit any; no `any` unless approved; strong typing everywhere.",
    ],
    alternatives: ["JavaScript — rejected: scalability"],
  },
  {
    id: "ADR-003",
    title: "Use Playwright as Browser Engine",
    status: "Accepted",
    context: [
      "The platform requires modern browser automation, SPA support, cross-browser, headless, accessibility and tracing.",
    ],
    decision: [
      "Playwright becomes the browser abstraction. No Selenium.",
      "The browser abstraction remains replaceable in the future.",
    ],
    benefits: ["Better API", "Faster", "Reliable", "Cross-browser", "Modern"],
  },
  {
    id: "ADR-004",
    title: "Clean Architecture",
    status: "Accepted",
    context: ["Every package must keep its layers separated and its dependencies pointing inward."],
    decision: [
      "Every package follows Domain → Application → Infrastructure → Presentation.",
      "No infrastructure dependency inside the domain layer.",
    ],
    benefits: ["Maintainability", "Testing", "Scalability"],
  },
  {
    id: "ADR-005",
    title: "Plugin Architecture",
    status: "Accepted",
    context: [
      "Future plugins: accessibility, visual QA, performance, security, GraphQL, SEO, React, Angular, Vue.",
    ],
    decision: [
      "Every feature outside the core becomes a plugin.",
      "Plugins cannot modify core; plugins communicate only through contracts.",
    ],
  },
  {
    id: "ADR-006",
    title: "Artifact-First Architecture",
    status: "Accepted",
    context: ["Most AI systems repeatedly crawl applications, which is slow and wasteful."],
    decision: [
      "Every phase produces immutable artifacts: ApplicationMap → UIAnalysis → FlowMap → TestCases → Automation.",
      "Each phase consumes artifacts; never recrawl unnecessarily.",
    ],
    benefits: ["Repeatability", "Versioning", "Caching", "Debugging", "AI reproducibility"],
  },
  {
    id: "ADR-007",
    title: "Event-Driven Communication",
    status: "Accepted",
    context: ["Modules must never depend on each other's implementations."],
    decision: [
      "Modules never call each other directly — they publish and subscribe to events.",
      "Example pipeline: PAGE_DISCOVERED → DOM_EXTRACTED → REPORT_CREATED.",
    ],
    benefits: ["Loose coupling", "Scalable", "Easy plugin support"],
  },
  {
    id: "ADR-008",
    title: "AI Provider Abstraction",
    status: "Accepted",
    context: ["AI models evolve quickly; the platform must not be locked to a single vendor."],
    decision: [
      "Never bind the platform to one LLM.",
      "Support adapters: OpenAI, Claude, Gemini, Ollama, future providers.",
    ],
    benefits: ["Vendor independence"],
  },
  {
    id: "ADR-009",
    title: "Prompt Library",
    status: "Accepted",
    context: ["Prompts are versionable, reviewable artifacts — not code."],
    decision: [
      "Prompts are files, never hardcoded.",
      "Repository: prompts/ — test-design/, automation/, coverage/, risk/.",
    ],
    benefits: ["Version controlled", "Reviewable", "Reusable"],
  },
  {
    id: "ADR-010",
    title: "JSON Artifacts",
    status: "Accepted",
    context: ["Every phase must hand off machine-readable state to the next phase."],
    decision: [
      "Every phase exports JSON: ApplicationMap.json, FlowMap.json, UIAnalysis.json.",
    ],
    benefits: ["Machine readable", "Versionable", "AI friendly"],
  },
  {
    id: "ADR-011",
    title: "Configuration-as-Code",
    status: "Accepted",
    context: ["No magic numbers; every tunable must be expressed in configuration."],
    decision: [
      "Everything configurable; never hardcode.",
      "YAML/JSON config covers: workers, retries, timeouts, screenshots, viewport, authentication, plugins.",
    ],
  },
  {
    id: "ADR-012",
    title: "Structured Logging",
    status: "Accepted",
    context: ["Observability-first engineering requires machine-parseable logs."],
    decision: [
      "Use Pino; JSON logs only; no console.log in production code.",
      "Log levels: TRACE, DEBUG, INFO, WARN, ERROR, FATAL.",
    ],
  },
  {
    id: "ADR-013",
    title: "Dependency Injection",
    status: "Accepted",
    context: ["Direct instantiation inside business logic couples modules and blocks testing."],
    decision: [
      "No direct instantiation inside business logic; inject dependencies through constructors.",
    ],
    benefits: ["Testing", "Plugins", "Maintainability"],
  },
  {
    id: "ADR-014",
    title: "Contract-First Development",
    status: "Accepted",
    context: ["Modules must integrate through stable interfaces, not implementations."],
    decision: [
      "Contracts and shared interfaces are defined before implementations.",
      "Modules implement contracts — never another module's implementation.",
    ],
  },
];

/* ================================================================== */
/* ACS — AI CODING SPECIFICATION (Phase 1 · v1.0)                     */
/* ================================================================== */

export const ACS_PURPOSE =
  "The AI Coding Specification (ACS) defines how every module in Phase 1 must be implemented. Unlike the PRD, which defines what to build, and the SDS, which defines how the system is designed, the ACS defines how code must be written. This document is the implementation contract for developers and AI coding agents.";

export const ACS_PHILOSOPHY = [
  "Production-ready code only",
  "Readability over cleverness",
  "Deterministic behavior",
  "Strong typing",
  "No hidden side effects",
  "Single Responsibility Principle",
  "Explicit dependencies",
  "Testability-first",
  "Observability-first",
  "Plugin-friendly",
];

export const ACS_NAMING: Array<[string, string]> = [
  ["Classes", "PascalCase"],
  ["Interfaces", "prefix with I"],
  ["Types", "PascalCase"],
  ["Enums", "PascalCase"],
  ["Files", "kebab-case"],
  ["Folders", "kebab-case"],
  ["Constants", "UPPER_SNAKE_CASE"],
  ["Variables", "camelCase"],
  ["Private members", "private"],
  ["Readonly", "whenever possible"],
];

export const ACS_STRUCTURE = [
  "apps/crawler/",
  "apps/cli/",
  "packages/core/",
  "packages/crawler-engine/",
  "packages/browser-manager/",
  "packages/queue-manager/",
  "packages/extractors/",
  "packages/storage/",
  "packages/reporting/",
  "packages/shared/",
  "packages/events/",
  "packages/plugins/",
];

export const ACS_STRUCTURE_RULE =
  "No business logic may exist inside apps — business logic belongs in packages.";

export const ACS_DEPENDENCY_RULES = [
  "Allowed: apps → packages",
  "Forbidden: package → another package's implementation",
  "Packages communicate only through interfaces",
];

export const ACS_DI =
  "Never instantiate dependencies inside business logic — every service receives dependencies through constructors.";

export const ACS_ERROR_CATEGORIES = [
  "ValidationError",
  "ConfigurationError",
  "NavigationError",
  "ExtractionError",
  "StorageError",
  "PluginError",
  "TimeoutError",
  "RetryExceededError",
];

export const ACS_LOG_FIELDS = [
  "Timestamp",
  "Correlation ID",
  "Module",
  "Event",
  "URL",
  "Duration",
  "Severity",
];

export const ACS_EVENTS = [
  "PAGE_DISCOVERED",
  "PAGE_VISITED",
  "PAGE_FAILED",
  "COMPONENT_EXTRACTED",
  "REPORT_GENERATED",
];

export const ACS_ARTIFACT_FIELDS = ["id", "version", "timestamp", "source", "schemaVersion"];

export const ACS_MODULE_TEMPLATE = [
  "commands/",
  "services/",
  "models/",
  "interfaces/",
  "events/",
  "errors/",
  "config/",
  "utils/",
  "tests/",
];

export interface ACSResponsibility {
  module: string;
  must: string[];
  mustNot: string[];
}

export const ACS_RESPONSIBILITIES: ACSResponsibility[] = [
  {
    module: "Queue Manager",
    must: ["Queue creation", "URL normalization", "Duplicate detection", "BFS", "DFS", "Retry queue", "Priority queue", "Statistics"],
    mustNot: ["Navigate browsers", "Extract DOM", "Save reports"],
  },
  {
    module: "Browser Manager",
    must: ["Browser lifecycle", "Context lifecycle", "Page lifecycle", "Authentication", "Viewports"],
    mustNot: ["Crawl URLs", "Save data"],
  },
  {
    module: "Crawler Engine",
    must: ["Navigation", "Wait strategies", "Redirect handling", "Link discovery", "Crawl orchestration"],
    mustNot: ["Save artifacts", "Generate reports"],
  },
];

/* ================================================================== */
/* SPRINT 1 — TECHNICAL IMPLEMENTATION SPEC (v1.0)                    */
/* ================================================================== */

export const S1_OBJECTIVE =
  "Establish a production-grade monorepo, development environment, infrastructure, coding standards, CI/CD pipeline, and foundational architecture that all future sprints build upon.";

export const S1_GOAL =
  "A fully functional development platform where any developer can clone the repository, execute a single setup command, and obtain a working local environment: frontend application, backend API, background worker, PostgreSQL, Redis, RabbitMQ, Qdrant, MinIO and an Nginx reverse proxy. No business features are implemented during this sprint — only platform foundation.";

export const S1_ARCHITECTURE = [
  "Internet",
  "  │",
  "  ▼",
  "Nginx Reverse Proxy",
  "┌─────────┬─────────┐",
  "│         │         │",
  "▼         ▼         ▼",
  "Next.js   FastAPI   Worker",
  "              │",
  "  ┌───────────┼────────────────┐",
  "  ▼           ▼                ▼",
  "PostgreSQL  RabbitMQ         Redis",
  "  │",
  "  ▼",
  "SQLAlchemy",
  "",
  "FastAPI → Qdrant · MinIO · Future AI Services",
];

export const S1_REPO_TREE: string[] = [
  "jantleqa/",
  "├── apps/",
  "│   ├── web/",
  "│   │   ├── app/  components/  hooks/  lib/",
  "│   │   ├── public/  styles/  types/",
  "│   │   ├── middleware.ts",
  "│   │   ├── next.config.ts",
  "│   │   └── package.json",
  "│   ├── api/",
  "│   │   ├── app/",
  "│   │   │   ├── api/  core/  db/  models/  repositories/",
  "│   │   │   ├── services/  schemas/  middleware/",
  "│   │   │   ├── dependencies/  events/",
  "│   │   │   └── main.py",
  "│   │   ├── alembic/",
  "│   │   ├── tests/",
  "│   │   ├── pyproject.toml",
  "│   │   └── Dockerfile",
  "│   └── worker/",
  "│       ├── tasks/  consumers/  jobs/  scheduler/",
  "│       ├── app.py",
  "│       └── Dockerfile",
  "├── packages/",
  "│   ├── shared/  ui/  logger/  config/  types/  core/",
  "├── infrastructure/",
  "│   ├── docker/  nginx/  monitoring/",
  "│   ├── postgres/  redis/  rabbitmq/  qdrant/  minio/",
  "├── scripts/",
  "├── docs/",
  "├── .github/",
  "├── docker-compose.yml",
  "└── README.md",
];

export const S1_STACK: Array<{ group: string; items: string[] }> = [
  {
    group: "Frontend",
    items: ["Next.js 15", "React", "TypeScript", "TailwindCSS", "shadcn/ui", "TanStack Query", "Zod", "React Hook Form", "App Router", "Vitest", "Playwright (future)"],
  },
  {
    group: "Backend",
    items: ["Python 3.12+", "FastAPI", "SQLAlchemy 2.x", "Alembic", "Pydantic V2", "FastAPI Depends", "Pytest"],
  },
  {
    group: "Worker",
    items: ["Python", "Celery", "RabbitMQ", "Redis"],
  },
  {
    group: "Infrastructure",
    items: ["PostgreSQL 16", "Redis 8", "RabbitMQ 4", "Qdrant", "MinIO", "Nginx", "Docker", "Docker Compose"],
  },
];

export const S1_STANDARDS: Array<{ area: string; tools: string[] }> = [
  { area: "Python", tools: ["Black", "Ruff", "isort", "mypy"] },
  { area: "Node", tools: ["ESLint", "Prettier", "TypeScript Strict"] },
  { area: "Git", tools: ["Conventional Commits — feat(auth) · fix(worker) · refactor(core) · docs(readme) · test(api)"] },
];

export const S1_ENV_FILES = [".env", ".env.local", ".env.development", ".env.production"];

export const S1_ENV_VARS = [
  "POSTGRES_HOST",
  "POSTGRES_PORT",
  "POSTGRES_DB",
  "POSTGRES_USER",
  "POSTGRES_PASSWORD",
  "REDIS_URL",
  "RABBITMQ_URL",
  "QDRANT_URL",
  "MINIO_ENDPOINT",
  "MINIO_ACCESS_KEY",
  "MINIO_SECRET_KEY",
  "JWT_SECRET",
  "JWT_ALGORITHM",
  "API_URL",
  "FRONTEND_URL",
  "LOG_LEVEL",
];

export const S1_CONTAINERS = ["frontend", "backend", "worker", "postgres", "redis", "rabbitmq", "qdrant", "minio", "nginx"];

export const S1_STARTUP = "docker compose up -d";

export const S1_SHARED: Array<{ name: string; contents: string[] }> = [
  { name: "shared", contents: ["constants", "utilities", "API client", "helper functions"] },
  { name: "types", contents: ["User", "Role", "Permission", "Project", "Execution", "Artifact", "Report"] },
  { name: "logger", contents: ["JSON logging", "Structured logging", "Request IDs", "Correlation IDs", "Trace IDs"] },
  { name: "config", contents: ["Configuration loader", "Environment validation", "Runtime configuration"] },
  { name: "core", contents: ["Event Bus abstraction", "Plugin loader scaffold", "Workflow abstraction", "Feature flag scaffold"] },
];

export const S1_BACKEND_LAYERS: Array<{ folder: string; responsibility: string }> = [
  { folder: "api/", responsibility: "HTTP layer only" },
  { folder: "services/", responsibility: "Business logic" },
  { folder: "repositories/", responsibility: "Database access" },
  { folder: "models/", responsibility: "SQLAlchemy models" },
  { folder: "schemas/", responsibility: "Pydantic models" },
  { folder: "middleware/", responsibility: "Middlewares" },
  { folder: "events/", responsibility: "Future event bus" },
  { folder: "dependencies/", responsibility: "Dependency injection" },
];

export const S1_DB_TABLES = ["users", "roles", "permissions", "user_roles", "role_permissions"];
export const S1_DB_MIGRATIONS = "Alembic";

export const S1_REDIS = ["Caching", "Rate limiting", "Session cache", "Task cache", "Temporary storage"];

export const S1_RABBITMQ_QUEUES = ["default", "uploads", "reports", "notifications", "ai", "scheduler"];
export const S1_RABBITMQ_DLQ = "Dead Letter Queue — required";
export const S1_RABBITMQ_RETRY = "Retry strategy: exponential backoff";

export const S1_MINIO_BUCKETS = ["uploads", "screenshots", "videos", "artifacts", "reports", "exports"];
export const S1_MINIO_VERSIONING = "Future object versioning must be supported";

export const S1_QDRANT_COLLECTIONS = ["requirements", "knowledge", "documents"];
export const S1_QDRANT_NOTE = "Collections remain empty during Sprint 1 — connectivity only.";

export const S1_HEALTH: Array<{ path: string; check: string }> = [
  { path: "GET /health", check: "Liveness" },
  { path: "GET /health/database", check: "PostgreSQL" },
  { path: "GET /health/cache", check: "Redis" },
  { path: "GET /health/storage", check: "MinIO" },
  { path: "GET /health/vector", check: "Qdrant" },
  { path: "GET /health/message-broker", check: "RabbitMQ" },
];

export const S1_HEALTH_RESPONSE = '{"status": "healthy"}';

export const S1_LOG_FIELDS = ["Request ID", "Timestamp", "Service Name", "Execution Time", "Status Code"];
export const S1_LOG_FORMAT = "JSON";

export const S1_ERROR_SCOPE = ["Validation errors", "Unhandled exceptions", "Database errors", "HTTP errors"];
export const S1_ERROR_RESPONSE = ["success: false", "error.code", "error.message", "error.details[]"];

export const S1_CI_STAGES = [
  "Checkout",
  "Install Dependencies",
  "Lint",
  "Type Check",
  "Run Tests",
  "Build Frontend",
  "Build Backend",
  "Build Docker Images",
  "Upload Artifacts",
];
export const S1_CI_FAIL_FAST = "Pipeline must fail immediately if any stage fails.";

export const S1_DOCS = [
  "README.md",
  "Architecture.md",
  "Development Guide",
  "Git Workflow",
  "Folder Structure",
  "Docker Guide",
  "Environment Guide",
  "Contribution Guide",
  "Coding Standards",
];

export const S1_VSCODE_FILES = ["launch.json", "tasks.json", "settings.json", "extensions.json"];
export const S1_VSCODE_EXTENSIONS = ["Python", "ESLint", "Docker", "Prettier", "TailwindCSS", "GitLens"];

export const S1_SECURITY = [
  "Environment validation",
  "Secrets not committed",
  "CORS middleware",
  "Secure headers",
  "Rate limiter scaffold",
  "Password hashing utility",
  "JWT scaffold",
];

export const S1_TESTING: Array<{ area: string; tool: string }> = [
  { area: "Backend", tool: "Pytest" },
  { area: "Frontend", tool: "Vitest" },
  { area: "Coverage", tool: "≥ 80%" },
  { area: "Mocks", tool: "Database · Redis · RabbitMQ" },
];

export const S1_OBSERVABILITY = [
  "OpenTelemetry scaffold",
  "Prometheus endpoint",
  "Grafana configuration",
  "Structured logs",
  "Health dashboards",
];

export const S1_MAKE = ["install", "dev", "test", "lint", "format", "build", "docker", "clean"];

export const S1_ACCEPTANCE: string[] = [
  "Repository follows the defined monorepo structure",
  "All services start successfully using Docker Compose",
  "Frontend is accessible through the reverse proxy",
  "Backend exposes Swagger and OpenAPI documentation",
  "Worker successfully connects to RabbitMQ and Redis",
  "PostgreSQL is reachable and migrations execute successfully",
  "Redis connectivity is verified",
  "RabbitMQ queues are automatically created",
  "Qdrant connection is verified",
  "MinIO buckets are created automatically",
  "Health endpoints report all services as healthy",
  "Logging is structured in JSON with request correlation",
  "Global exception handling returns standardized responses",
  "Linting, formatting, and type checking pass without errors",
  "GitHub Actions completes successfully on every push and pull request",
  "Developer onboarding requires no manual configuration beyond environment variables",
  "All mandatory documentation is present and up to date",
];

export const S1_DOD = [
  "Infrastructure is production-ready",
  "Local development environment is reproducible",
  "All foundational services communicate successfully",
  "Code quality gates are enforced automatically",
  "CI/CD pipeline is operational",
  "Security, logging, health checks, and observability scaffolding are in place",
  "Repository is fully prepared for Sprint 2 (Authentication & User Management) without architectural refactoring",
];
