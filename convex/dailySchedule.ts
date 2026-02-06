import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { checkAccess } from "./lib/permissions";

export const getByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    return await ctx.db
      .query("dailySchedule")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

export const getByDay = query({
  args: {
    projectId: v.id("projects"),
    day: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    const schedules = await ctx.db
      .query("dailySchedule")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .filter((q) => q.eq(q.field("day"), args.day))
      .collect();
    return schedules[0] ?? null;
  },
});

export const create = mutation({
  args: {
    projectId: v.id("projects"),
    day: v.number(),
    date: v.string(),
    phase: v.string(),
    morningBlock: v.string(),
    afternoonBlock: v.string(),
    deliverables: v.string(),
    totalHours: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "owner");

    const id = await ctx.db.insert("dailySchedule", args);
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("dailySchedule"),
    day: v.optional(v.number()),
    date: v.optional(v.string()),
    phase: v.optional(v.string()),
    morningBlock: v.optional(v.string()),
    afternoonBlock: v.optional(v.string()),
    deliverables: v.optional(v.string()),
    totalHours: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Daily schedule entry not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "owner");

    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        updates[key] = value;
      }
    }

    await ctx.db.patch(id, updates);
    return id;
  },
});
