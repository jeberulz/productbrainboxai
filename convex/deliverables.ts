import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { checkAccess } from "./lib/permissions";
import { createActivity } from "./lib/activity_helpers";

export const getByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    return await ctx.db
      .query("deliverables")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

export const getByPhase = query({
  args: { phaseId: v.id("phases") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const phase = await ctx.db.get(args.phaseId);
    if (!phase) throw new Error("Phase not found");
    await checkAccess(ctx, phase.projectId, identity.subject, "viewer");

    return await ctx.db
      .query("deliverables")
      .withIndex("by_phaseId", (q) => q.eq("phaseId", args.phaseId))
      .collect();
  },
});

export const getByTask = query({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const task = await ctx.db.get(args.taskId);
    if (!task) throw new Error("Task not found");
    await checkAccess(ctx, task.projectId, identity.subject, "viewer");

    return await ctx.db
      .query("deliverables")
      .withIndex("by_taskId", (q) => q.eq("taskId", args.taskId))
      .collect();
  },
});

export const create = mutation({
  args: {
    projectId: v.id("projects"),
    taskId: v.optional(v.id("tasks")),
    phaseId: v.id("phases"),
    name: v.string(),
    format: v.string(),
    status: v.union(
      v.literal("not_started"),
      v.literal("in_progress"),
      v.literal("in_review"),
      v.literal("complete")
    ),
    fileUrl: v.optional(v.string()),
    assigneeId: v.optional(v.string()),
    dayDue: v.number(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "owner");

    const id = await ctx.db.insert("deliverables", args);
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("deliverables"),
    taskId: v.optional(v.id("tasks")),
    name: v.optional(v.string()),
    format: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("not_started"),
        v.literal("in_progress"),
        v.literal("in_review"),
        v.literal("complete")
      )
    ),
    fileUrl: v.optional(v.string()),
    assigneeId: v.optional(v.string()),
    dayDue: v.optional(v.number()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Deliverable not found");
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

export const updateStatus = mutation({
  args: {
    id: v.id("deliverables"),
    status: v.union(
      v.literal("not_started"),
      v.literal("in_progress"),
      v.literal("in_review"),
      v.literal("complete")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Deliverable not found");
    // Collaborators can check off deliverables (update status)
    await checkAccess(ctx, existing.projectId, identity.subject, "collaborator");

    await ctx.db.patch(args.id, { status: args.status });

    // Track activity for deliverable status change
    if (args.status !== existing.status) {
      const actionText = args.status === "complete"
        ? "completed deliverable"
        : `updated deliverable status to ${args.status.replace(/_/g, " ")}`;

      await createActivity(ctx, {
        projectId: existing.projectId,
        action: actionText,
        details: existing.name,
      });
    }

    return args.id;
  },
});

export const remove = mutation({
  args: { id: v.id("deliverables") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Deliverable not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "owner");

    await ctx.db.delete(args.id);
    return args.id;
  },
});
