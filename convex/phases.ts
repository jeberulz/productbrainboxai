import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { checkAccess } from "./lib/permissions";

export const getByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    const phases = await ctx.db
      .query("phases")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .collect();
    return phases.sort((a, b) => a.order - b.order);
  },
});

export const create = mutation({
  args: {
    projectId: v.id("projects"),
    name: v.string(),
    description: v.string(),
    order: v.number(),
    color: v.string(),
    startDay: v.number(),
    endDay: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "owner");

    const id = await ctx.db.insert("phases", args);
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("phases"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    order: v.optional(v.number()),
    color: v.optional(v.string()),
    startDay: v.optional(v.number()),
    endDay: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Phase not found");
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

export const remove = mutation({
  args: { id: v.id("phases") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Phase not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "owner");

    await ctx.db.delete(args.id);
    return args.id;
  },
});

export const reorder = mutation({
  args: { ids: v.array(v.id("phases")) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    // Verify access using the first phase's projectId
    if (args.ids.length === 0) return;
    const firstPhase = await ctx.db.get(args.ids[0]);
    if (!firstPhase) throw new Error("Phase not found");
    await checkAccess(ctx, firstPhase.projectId, identity.subject, "owner");

    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i });
    }
  },
});
