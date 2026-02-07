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
      .query("research")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

export const getByCategory = query({
  args: {
    projectId: v.id("projects"),
    category: v.union(
      v.literal("competitor"),
      v.literal("heuristic"),
      v.literal("persona"),
      v.literal("reference"),
      v.literal("note")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    return await ctx.db
      .query("research")
      .withIndex("by_category", (q) =>
        q.eq("projectId", args.projectId).eq("category", args.category)
      )
      .collect();
  },
});

export const create = mutation({
  args: {
    projectId: v.id("projects"),
    category: v.union(
      v.literal("competitor"),
      v.literal("heuristic"),
      v.literal("persona"),
      v.literal("reference"),
      v.literal("note")
    ),
    title: v.string(),
    content: v.string(),
    score: v.optional(v.number()),
    tags: v.array(v.string()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "owner");

    const id = await ctx.db.insert("research", args);
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("research"),
    category: v.optional(
      v.union(
        v.literal("competitor"),
        v.literal("heuristic"),
        v.literal("persona"),
        v.literal("reference"),
        v.literal("note")
      )
    ),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
    score: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    order: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Research entry not found");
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

// Separate mutation for notes — allows collaborators (not just owners) to annotate
export const updateNotes = mutation({
  args: {
    id: v.id("research"),
    notes: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Research entry not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "collaborator");

    await ctx.db.patch(args.id, { notes: args.notes });
    return args.id;
  },
});

export const remove = mutation({
  args: { id: v.id("research") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Research entry not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "owner");

    await ctx.db.delete(args.id);
    return args.id;
  },
});
