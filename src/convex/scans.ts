import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Discovery scan lifecycle.
 *
 * The console streams the crawl through the engine pipeline stages. The
 * crawl action persists every run so each discovery is traceable — one of
 * the platform's core principles.
 */

export const listScans = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const scans = await ctx.db
      .query("scans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(25);
    // Lean rows: the artifacts JSON (full crawl payload) is heavy and only
    // needed by the per-scan results viewer (getScan).
    return scans.map((scan) => {
      const { artifacts: _artifacts, ...rest } = scan;
      return rest;
    });
  },
});

export const getScan = query({
  args: { scanId: v.id("scans") },
  handler: async (ctx, { scanId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const scan = await ctx.db.get(scanId);
    if (scan === null || scan.userId !== userId) return null;
    return scan;
  },
});

export const startScan = mutation({
  args: {
    targetUrl: v.string(),
    maxDepth: v.optional(v.number()),
    maxPages: v.optional(v.number()),
    workers: v.optional(v.number()),
  },
  handler: async (ctx, { targetUrl, maxDepth, maxPages, workers }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");

    let url: URL;
    try {
      url = new URL(targetUrl);
    } catch {
      throw new Error("Invalid target URL");
    }
    if (!/^https?:$/.test(url.protocol)) {
      throw new Error("Only http(s) targets are supported");
    }

    // Any scan left `running` (e.g. the user navigated away mid-run) is
    // considered interrupted — never silently resurrect a stale pipeline.
    const stale = await ctx.db
      .query("scans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "running"))
      .collect();
    for (const scan of stale) {
      await ctx.db.patch(scan._id, {
        status: "failed",
        error: "interrupted: superseded by a new run",
      });
    }

    const scanId = await ctx.db.insert("scans", {
      userId,
      targetUrl: url.origin + url.pathname,
      status: "running",
      stage: 0,
      startedAt: Date.now(),
      maxDepth,
      maxPages,
      workers,
      log: ["jantleqa discover --target " + url.origin + url.pathname],
    });
    return scanId;
  },
});

export const updateProgress = mutation({
  args: {
    scanId: v.id("scans"),
    stage: v.number(),
    pagesDiscovered: v.number(),
    totalPages: v.number(),
    log: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");

    const scan = await ctx.db.get(args.scanId);
    if (scan === null || scan.userId !== userId) {
      throw new Error("Scan not found");
    }

    await ctx.db.patch(args.scanId, {
      stage: args.stage,
      pagesDiscovered: args.pagesDiscovered,
      totalPages: args.totalPages,
      log: args.log.slice(-200),
    });
  },
});

export const completeScan = mutation({
  args: {
    scanId: v.id("scans"),
    pagesDiscovered: v.number(),
    flowsFound: v.number(),
    testCases: v.number(),
    coverage: v.number(),
    issuesFound: v.number(),
    riskScore: v.number(),
    screenshotCount: v.number(),
    artifacts: v.string(),
    log: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");

    const scan = await ctx.db.get(args.scanId);
    if (scan === null || scan.userId !== userId) {
      throw new Error("Scan not found");
    }

    await ctx.db.patch(args.scanId, {
      status: "completed",
      stage: 8,
      completedAt: Date.now(),
      pagesDiscovered: args.pagesDiscovered,
      flowsFound: args.flowsFound,
      testCases: args.testCases,
      coverage: args.coverage,
      issuesFound: args.issuesFound,
      riskScore: args.riskScore,
      screenshotCount: args.screenshotCount,
      artifacts: args.artifacts,
      log: args.log.slice(-200),
    });
  },
});

export const failScan = mutation({
  args: { scanId: v.id("scans"), error: v.string() },
  handler: async (ctx, { scanId, error }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");

    const scan = await ctx.db.get(scanId);
    if (scan === null || scan.userId !== userId) {
      throw new Error("Scan not found");
    }

    await ctx.db.patch(scanId, { status: "failed", error });
  },
});

export const deleteScan = mutation({
  args: { scanId: v.id("scans") },
  handler: async (ctx, { scanId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");

    const scan = await ctx.db.get(scanId);
    if (scan === null || scan.userId !== userId) {
      throw new Error("Scan not found");
    }
    await ctx.db.delete(scanId);
  },
});
