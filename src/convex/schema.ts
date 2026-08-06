import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // add other tables here

    // Discovery scans run from the console. Each row tracks a crawl of a
    // target URL through the engine pipeline stages.
    scans: defineTable({
      userId: v.id("users"), // owner of the scan
      targetUrl: v.string(), // url that was discovered
      status: v.union(
        v.literal("running"),
        v.literal("completed"),
        v.literal("failed"),
      ),
      stage: v.optional(v.number()), // current pipeline stage index
      pagesDiscovered: v.optional(v.number()),
      totalPages: v.optional(v.number()), // queue size discovered so far
      flowsFound: v.optional(v.number()),
      testCases: v.optional(v.number()),
      coverage: v.optional(v.number()),
      issuesFound: v.optional(v.number()),
      riskScore: v.optional(v.number()),
      screenshotCount: v.optional(v.number()),
      log: v.optional(v.array(v.string())), // streaming crawl log lines
      artifacts: v.optional(v.string()), // JSON artifacts payload
      maxDepth: v.optional(v.number()), // config: crawl depth cap
      maxPages: v.optional(v.number()), // config: page cap
      workers: v.optional(v.number()), // config: concurrency
      startedAt: v.number(),
      completedAt: v.optional(v.number()),
      error: v.optional(v.string()),
    }).index("by_user", ["userId"]),

    // tableName: defineTable({
    //   ...
    //   // table fields
    // }).index("by_field", ["field"])
  },
  {
    schemaValidation: false,
  },
);

export default schema;
