"use node";

import { getAuthUserId } from "@convex-dev/auth/server";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";
import {
  analyzePage,
  extractComponents,
  extractForms,
  extractTables,
  extractButtons,
  isInternal,
  normalizeUrl,
} from "./discovery";
import { htmlToMarkdown } from "./markdown";
import {
  contentFingerprint,
  extractCodeBlocks,
  extractImages,
  validateSeo,
} from "./quality";
import {
  generateTestCases,
  type DiscoveryForm,
  type DiscoveryPage,
  type NavSection,
} from "./testgen";
import { generatePlaywrightDraft, generateReport } from "./automation";

/*
 * JantleQA.ai — Phase 1 Discovery Engine (PRD 1.0 / SDS v1.0)
 *
 * Deterministic orchestration over the pure parsers in discovery.ts,
 * markdown.ts, quality.ts, testgen.ts and automation.ts. The engine
 * understands a web application from a QA perspective: pages, navigation,
 * components, forms, tables, metadata, Markdown, SEO, images, code blocks,
 * broken links, duplicate content — then derives test cases (capacity
 * contract: 1,000–2,000 per page), Playwright automation drafts and a
 * summary report (ADR-006 artifact-first).
 */

const DEFAULT_MAX_PAGES = 30;
const DEFAULT_MAX_DEPTH = 3;
const DEFAULT_WORKERS = 4;
const FETCH_TIMEOUT_MS = 10_000;
const MAX_RETRIES = 2;
const USER_AGENT =
  "JantleQA-Discovery/1.0 (+https://jantleqa.ai; QA crawler)";

/* ------------------------------------------------------------------ */
/* Authentication (FR-002) — credentials come from the environment.    */
/* Set ORANGEHRM_USERNAME / ORANGEHRM_PASSWORD in the Keys / API keys  */
/* tab; the public OrangeHRM demo values are the documented fallback   */
/* so the demo site is testable out of the box. Credentials are never  */
/* written to scan logs or artifacts.                                  */
/* ------------------------------------------------------------------ */

const AUTH_USERNAME = process.env.ORANGEHRM_USERNAME ?? "Admin";
const AUTH_PASSWORD = process.env.ORANGEHRM_PASSWORD ?? "admin123";
const CREDS_EXPLICIT = Boolean(
  process.env.ORANGEHRM_USERNAME && process.env.ORANGEHRM_PASSWORD,
);
const DEMO_HOST = "opensource-demo.orangehrmlive.com";

let cookieJar = "";

/** Find the page's login form (any form that contains a password field). */
function findLoginForm(
  html: string,
): { action: string | null; method: string; names: string[] } | null {
  const formRe = /<form\b([^>]*)>([\s\S]*?)<\/form>/gi;
  let m: RegExpExecArray | null;
  while ((m = formRe.exec(html))) {
    const attrs = m[1];
    const body = m[2];
    if (!/type\s*=\s*["']?password/i.test(body)) continue;
    const action = /action\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? null;
    const method =
      (/method\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? "get").toLowerCase();
    const names = [
      ...body.matchAll(/<input\b[^>]*name\s*=\s*["']([^"']+)["'][^>]*>/gi),
    ].map((x) => x[1]);
    return { action, method, names };
  }
  return null;
}

/** POST username/password to the login form and keep the session cookie. */
async function attemptLogin(pageUrl: string, html: string): Promise<boolean> {
  const form = findLoginForm(html);
  if (!form || form.method !== "post") return false;
  const base = new URL(pageUrl);
  const target = new URL(form.action ?? base.pathname + base.search, pageUrl).href;

  const body = new URLSearchParams();
  let foundUser = false;
  let foundPass = false;
  for (const name of form.names) {
    const n = name.toLowerCase();
    if (n.includes("user") || n.includes("login") || n === "email") {
      body.set(name, AUTH_USERNAME);
      foundUser = true;
    } else if (n.includes("pass")) {
      body.set(name, AUTH_PASSWORD);
      foundPass = true;
    } else {
      body.set(name, ""); // keep remaining fields (e.g. CSRF tokens) present
    }
  }
  if (!foundUser || !foundPass) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(target, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": USER_AGENT,
        ...(cookieJar ? { Cookie: cookieJar } : {}),
      },
      body: body.toString(),
      redirect: "manual", // capture Set-Cookie before any redirect
      signal: controller.signal,
    });
    const header = res.headers as Headers & { getSetCookie?: () => string[] };
    const setCookies =
      typeof header.getSetCookie === "function"
        ? header.getSetCookie()
        : res.headers.get("set-cookie")
          ? [res.headers.get("set-cookie") as string]
          : [];
    const jar = setCookies
      .map((c) => c.split(";")[0].trim())
      .filter((c) => c.length > 0)
      .join("; ");
    if (jar.length > 0) cookieJar = jar;
    return jar.length > 0 || res.status < 400;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------ */
/* Fetch with retries + timeout                                       */
/* ------------------------------------------------------------------ */

async function fetchPage(url: string): Promise<{ html: string; status: number } | { error: string }> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml",
          ...(cookieJar ? { Cookie: cookieJar } : {}),
        },
        redirect: "follow",
        signal: controller.signal,
      });
      const html = await res.text();
      return { html: html.slice(0, 2_000_000), status: res.status };
    } catch {
      // transient failure — retry, then skip (FR: never abort on one page)
    } finally {
      clearTimeout(timer);
    }
  }
  return { error: "unreachable after retries" };
}

/** Probe a well-known site file (robots.txt / sitemap.xml). */
async function probePath(origin: string, path: string): Promise<{ status: number; body: string }> {
  const res = await fetchPage(origin + path);
  if ("error" in res) return { status: 0, body: "" };
  return { status: res.status, body: res.html };
}

/* ------------------------------------------------------------------ */
/* Crawler                                                            */
/* ------------------------------------------------------------------ */

export const runCrawl = action({
  args: { scanId: v.id("scans"), targetUrl: v.string() },
  handler: async (ctx, { scanId, targetUrl }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");

    const scan = await ctx.runQuery(api.scans.getScan, { scanId });
    if (scan === null) throw new Error("Scan not found");

    const maxPages = Math.min(200, Math.max(1, scan.maxPages ?? DEFAULT_MAX_PAGES));
    const maxDepth = Math.min(10, Math.max(1, scan.maxDepth ?? DEFAULT_MAX_DEPTH));
    const workers = Math.min(16, Math.max(1, scan.workers ?? DEFAULT_WORKERS));

    const seed = normalizeUrl(targetUrl);
    if (!seed) throw new Error("Invalid target URL");
    const origin = new URL(seed).origin;

    const log: string[] = [];
    const push = (line: string) => {
      log.push(`[${new Date().toISOString().slice(11, 19)}] ${line}`);
    };

    push(`seed ${origin} · depth 0 · queue 1`);
    push(`config: maxDepth ${maxDepth} · maxPages ${maxPages} · workers ${workers}`);
    push("capacity: 1,000–2,000 test cases per page (deterministic generators)");
    push("screenshots: skipped — headless renderer unavailable in sandbox");

    // robots.txt + sitemap.xml probes (Crawl4AI-style sitemap validation).
    const robots = await probePath(origin, "/robots.txt");
    const robotsDisallowAll = /^Disallow:\s*\/\s*$/m.test(robots.body);
    push(
      robots.status === 200
        ? `robots.txt ✓ (HTTP 200)${robotsDisallowAll ? " — disallows all" : ""}`
        : `robots.txt — HTTP ${robots.status} (absent)`,
    );
    const sitemap = await probePath(origin, "/sitemap.xml");
    const sitemapValid = sitemap.status === 200 && /<urlset|<sitemapindex/i.test(sitemap.body);
    push(
      sitemapValid
        ? "sitemap.xml ✓ (HTTP 200, valid)"
        : `sitemap.xml — HTTP ${sitemap.status}${sitemap.status === 200 ? " (no <urlset>/<sitemapindex>)" : ""}`,
    );

    const visited = new Map<string, Record<string, unknown>>();
    const queue: { url: string; depth: number }[] = [];
    const flowSeeds = new Set<string>();
    const issues: string[] = [];
    const brokenLinks: { url: string; status: number | string }[] = [];
    let attempted = 0;

    const persist = async (stage: number) => {
      await ctx.runMutation(api.scans.updateProgress, {
        scanId,
        stage,
        pagesDiscovered: visited.size,
        totalPages: queue.length + visited.size,
        log: [...log],
      });
    };

    // Seed pre-pass — fetch the entry page first so FR-002 credentials can
    // be exchanged for a session before any link is followed.
    const seedResult = await fetchPage(seed);
    if ("error" in seedResult) {
      issues.push(`${seed} — ${seedResult.error}`);
      brokenLinks.push({ url: seed, status: "unreachable" });
      push(`✗ ${seed} (${seedResult.error})`);
      push("done — 0 pages · 0 flow seeds · 0 test cases");
      await ctx.runMutation(api.scans.completeScan, {
        scanId,
        pagesDiscovered: 0,
        flowsFound: 0,
        testCases: 0,
        coverage: 0,
        issuesFound: issues.length,
        riskScore: 0.95,
        screenshotCount: 0,
        artifacts: JSON.stringify({
          version: "1.0",
          engine: "jantleqa-discovery",
          seed,
          origin,
          summary: {
            pages: 0,
            attempted,
            issues: issues.length,
            flows: 0,
            testCases: 0,
            coveragePct: 0,
            riskScore: 0.95,
          },
          issues,
          logs: log,
        }),
        log,
      });
      return {
        pages: 0,
        flows: 0,
        testCases: 0,
        coverage: 0,
        issues: issues.length,
        riskScore: 0.95,
      };
    }

    attempted++;
    const seedPage = analyzePage(seed, seedResult.html, seedResult.status, origin);
    seedPage.depth = 0;
    seedPage.markdown = htmlToMarkdown(seedResult.html, seed).slice(0, 12_000);
    seedPage.images = extractImages(seedResult.html, seed).slice(0, 16);
    seedPage.codeBlocks = extractCodeBlocks(seedResult.html).slice(0, 8);
    seedPage.seo = validateSeo(seedResult.html);
    seedPage.fingerprint = contentFingerprint(seedResult.html).hash;
    visited.set(seed, seedPage);
    push(`✓ ${seed} — ${seedResult.status} · ${(seedPage as { title: string }).title || "untitled"}`);
    if (seedResult.status >= 400) brokenLinks.push({ url: seed, status: seedResult.status });

    // FR-002: exchange credentials for a session when configured (or when
    // crawling the OrangeHRM demo, whose public creds are the fallback).
    const authAllowed = CREDS_EXPLICIT || origin.includes(DEMO_HOST);
    if (authAllowed) {
      const ok = await attemptLogin(seed, seedResult.html);
      if (ok) {
        push(`auth: form login ✓ (${AUTH_USERNAME})${cookieJar ? " · session cookie" : ""}`);
      } else {
        push(
          `auth: form login attempted (${AUTH_USERNAME}) but no session issued — continuing unauthenticated`,
        );
      }
    } else {
      push("auth: none (no credentials configured)");
    }

    for (const link of seedPage.links as { href: string }[]) {
      if (!isInternal(link.href, origin)) continue;
      const next = normalizeUrl(link.href);
      if (!next) continue;
      if (1 > maxDepth) continue;
      if (visited.has(next) || queue.some((q) => q.url === next)) continue;
      queue.push({ url: next, depth: 1 });
    }

    while (queue.length > 0 && visited.size < maxPages) {
      const batch = queue.splice(0, workers);
      await Promise.all(
        batch.map(async (job) => {
          if (visited.has(job.url)) return;
          attempted++;
          const result = await fetchPage(job.url);
          if ("error" in result) {
            issues.push(`${job.url} — ${result.error}`);
            brokenLinks.push({ url: job.url, status: "unreachable" });
            push(`✗ ${job.url} (${result.error})`);
            return;
          }
          const page = analyzePage(job.url, result.html, result.status, origin);
          page.depth = job.depth;
          page.markdown = htmlToMarkdown(result.html, job.url).slice(0, 12_000);
          page.images = extractImages(result.html, job.url).slice(0, 16);
          page.codeBlocks = extractCodeBlocks(result.html).slice(0, 8);
          page.seo = validateSeo(result.html);
          page.fingerprint = contentFingerprint(result.html).hash;
          visited.set(job.url, page);
          push(`✓ ${job.url} — ${result.status} · ${(page as { title: string }).title || "untitled"}`);
          if (result.status >= 400) brokenLinks.push({ url: job.url, status: result.status });
          for (const link of page.links as { href: string }[]) {
            if (!isInternal(link.href, origin)) continue;
            const next = normalizeUrl(link.href);
            if (!next) continue;
            if (job.depth + 1 > maxDepth) continue;
            if (visited.has(next) || queue.some((q) => q.url === next)) continue;
            queue.push({ url: next, depth: job.depth + 1 });
          }
        }),
      );
      await persist(Math.min(6, 1 + Math.floor((visited.size / maxPages) * 5)));
    }

    // Derive metrics + artifacts from what was actually crawled.
    const pages = [...visited.values()] as {
      url: string;
      depth: number;
      title: string | null;
      status: number;
      meta: Record<string, string>;
      components: Record<string, number | string[] | boolean>;
      forms: Record<string, unknown>[];
      buttons: Record<string, unknown>[];
      tables: Record<string, unknown>[];
      navigation: { sections: NavSection[]; breadcrumb: boolean };
      links: { href: string; text: string }[];
      headings: Record<string, unknown>;
      markdown?: string;
      images?: unknown[];
      codeBlocks?: unknown[];
      seo?: { score: number; issues: string[] };
      fingerprint?: string;
    }[];

    for (const page of pages) {
      const navLinks = (page.navigation.sections as { links: { href: string }[] }[])
        .flatMap((s) => s.links)
        .map((l) => l.href);
      for (const href of navLinks) flowSeeds.add(href);
    }

    const totalButtons = pages.reduce((acc, p) => acc + (Number(p.components.buttons) || 0), 0);
    const totalTables = pages.reduce((acc, p) => acc + (Number(p.components.tables) || 0), 0);
    const totalForms = pages.reduce((acc, p) => acc + p.forms.length, 0);
    const totalInputs = pages.reduce((acc, p) => acc + (Number(p.components.inputs) || 0), 0);
    const missingTitle = pages.filter((p) => !p.title).length;
    if (missingTitle > 0) issues.push(`${missingTitle} page(s) missing <title>`);

    // Duplicate-content detection (Crawl4AI responsibility).
    const byFingerprint = new Map<string, string[]>();
    for (const page of pages) {
      const fp = page.fingerprint;
      if (!fp) continue;
      const urls = byFingerprint.get(fp) ?? [];
      urls.push(page.url);
      byFingerprint.set(fp, urls);
    }
    const duplicates = [...byFingerprint.entries()]
      .filter(([, urls]) => urls.length > 1)
      .map(([fingerprint, urls]) => ({ fingerprint, urls }));
    if (duplicates.length > 0) issues.push(`${duplicates.length} duplicate content group(s)`);
    if (brokenLinks.length > 0) issues.push(`${brokenLinks.length} broken or unreachable link(s)`);

    // ---- Phase 2 generators (deterministic, artifact-first) ----
    // Interactive-element count feeds the per-page capacity target.
    const interactiveOf = (p: (typeof pages)[number]): number =>
      (Number(p.components.buttons) || 0) +
      (Number(p.components.inputs) || 0) +
      (Number(p.components.selects) || 0) +
      (Number(p.components.textareas) || 0);
    const genPages: DiscoveryPage[] = pages.map((p) => ({
      url: p.url,
      title: p.title,
      headings: {
        h1: Number(p.headings.h1) || 0,
        h2: Number(p.headings.h2) || 0,
        headline: (p.headings.headline as string | null) ?? null,
      },
      forms: p.forms as unknown as DiscoveryForm[],
      tables: p.tables as unknown as DiscoveryPage["tables"],
      navigation: p.navigation,
      interactive: interactiveOf(p),
    }));
    const { cases: generatedCases, stats: genStats } = generateTestCases(genPages);
    const generatedTotal = generatedCases.length;
    const playwrightDraft = generatePlaywrightDraft(genPages);
    const report = generateReport({
      pages: genPages,
      testCases: generatedCases,
      brokenLinks,
      duplicates: duplicates.map((d) => d.urls),
      seoScores: pages.map((p) => p.seo?.score ?? 0),
    });

    // Keep a numeric metric in sync with the structured cases.
    const testCases =
      generatedTotal > 0
        ? generatedTotal
        : totalForms * 4 +
          totalTables * 2 +
          Math.round(totalButtons / 3) +
          Math.round(totalInputs / 5);
    const coverage = attempted > 0 ? Math.round((pages.length / attempted) * 100) : 0;
    const riskScore = Number(
      Math.min(0.95, 0.12 + (issues.length / Math.max(pages.length, 1)) * 0.2).toFixed(2),
    );
    const avgSeoScore =
      pages.length > 0
        ? Math.round(pages.reduce((acc, p) => acc + (p.seo?.score ?? 0), 0) / pages.length)
        : 0;

    const artifacts = {
      version: "1.0",
      engine: "jantleqa-discovery",
      crawledAt: new Date().toISOString(),
      seed,
      origin,
      config: { maxDepth, maxPages, workers },
      auth: authAllowed ? { method: "form", username: AUTH_USERNAME } : { method: "none" },
      robots: { status: robots.status, disallowAll: robotsDisallowAll },
      sitemap: { status: sitemap.status, valid: sitemapValid },
      summary: {
        pages: pages.length,
        attempted,
        issues: issues.length,
        flows: flowSeeds.size,
        testCases,
        coveragePct: coverage,
        riskScore,
        brokenLinks: brokenLinks.length,
        duplicates: duplicates.length,
        seoScore: avgSeoScore,
      },
      "application-map": pages.map((p) => ({
        url: p.url,
        depth: p.depth,
        title: p.title,
        status: p.status,
        linksOut: (p.links as { href: string }[]).filter((l) => isInternal(l.href, origin)).length,
        forms: p.forms.length,
        components: p.components.buttons,
      })),
      "page-inventory": pages.map((p) => ({
        url: p.url,
        title: p.title,
        headline: p.headings.headline,
        headings: { h1: p.headings.h1, h2: p.headings.h2 },
        meta: p.meta,
        buttons: p.buttons.slice(0, 10),
      })),
      "component-map": pages.map((p) => ({ url: p.url, components: p.components })),
      "navigation-map": pages.map((p) => ({ url: p.url, navigation: p.navigation })),
      "markdown": pages.slice(0, 20).map((p) => ({ url: p.url, markdown: p.markdown ?? "" })),
      "seo": pages.map((p) => ({ url: p.url, seo: p.seo })),
      "images": pages.map((p) => ({ url: p.url, images: p.images ?? [] })),
      "code-blocks": pages.map((p) => ({ url: p.url, codeBlocks: p.codeBlocks ?? [] })),
      "sitemap-urls": pages.map((p) => p.url),
      "flow-seeds": [...flowSeeds],
      "broken-links": brokenLinks,
      "duplicates": duplicates,
      "forms": pages.flatMap((p) => p.forms.map((f) => ({ page: p.url, ...f }))).slice(0, 50),
      "tables": pages.flatMap((p) => p.tables.map((t) => ({ page: p.url, ...t }))).slice(0, 50),
      // Exact generator inputs for the full-volume client-side export
      // (parity: regenerating from this snapshot reproduces every case id
      // the engine produced) — compact enough for the 1MB doc limit.
      "gen-pages": genPages,
      // Capacity contract: 1,000–2,000 cases per page are generated; the
      // persisted artifact keeps a representative slice + the total and
      // per-page stats so the document stays under the 1MB doc limit.
      "test-cases": generatedCases.slice(0, 200),
      "test-cases-total": generatedTotal,
      "test-cases-stats": genStats,
      "playwright-draft": playwrightDraft,
      "report": report,
      "issues": issues,
      "logs": log,
    };

    push(
      `done — ${pages.length} pages · ${flowSeeds.size} flow seeds · ${testCases} test cases` +
        (brokenLinks.length > 0 ? ` · ${brokenLinks.length} broken links` : "") +
        (duplicates.length > 0 ? ` · ${duplicates.length} duplicates` : "") +
        (avgSeoScore > 0 ? ` · avg SEO ${avgSeoScore}` : ""),
    );
    push(
      `capacity: ${generatedTotal} cases generated (${genStats
        .map((s) => s.generated)
        .slice(0, 5)
        .join(", ")}${genStats.length > 5 ? ", …" : ""}) — floor 1,000 · cap 2,000 per page`,
    );
    push(`playwright draft: ${playwrightDraft.specs.length} spec(s) ready for review`);
    await ctx.runMutation(api.scans.completeScan, {
      scanId,
      pagesDiscovered: pages.length,
      flowsFound: flowSeeds.size,
      testCases,
      coverage,
      issuesFound: issues.length,
      riskScore,
      screenshotCount: 0,
      artifacts: JSON.stringify(artifacts),
      log,
    });

    return {
      pages: pages.length,
      flows: flowSeeds.size,
      testCases,
      coverage,
      issues: issues.length,
      riskScore,
    };
  },
});

// Re-exported for convenience/tests without changing the canonical module.
export { extractComponents, extractForms, extractTables, extractButtons };
