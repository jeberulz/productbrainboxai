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
      .query("tasks")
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
      .query("tasks")
      .withIndex("by_phaseId", (q) => q.eq("phaseId", args.phaseId))
      .collect();
  },
});

export const getById = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const task = await ctx.db.get(args.id);
    if (!task) return null;
    await checkAccess(ctx, task.projectId, identity.subject, "viewer");

    return task;
  },
});

export const getByStatus = query({
  args: {
    projectId: v.id("projects"),
    status: v.union(
      v.literal("backlog"),
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("in_review"),
      v.literal("done"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    return await ctx.db
      .query("tasks")
      .withIndex("by_projectId_status", (q) =>
        q.eq("projectId", args.projectId).eq("status", args.status)
      )
      .collect();
  },
});

export const create = mutation({
  args: {
    projectId: v.id("projects"),
    phaseId: v.id("phases"),
    identifier: v.string(),
    title: v.string(),
    description: v.string(),
    deliverable: v.string(),
    priority: v.union(
      v.literal("urgent"),
      v.literal("high"),
      v.literal("medium"),
      v.literal("low"),
      v.literal("none")
    ),
    status: v.union(
      v.literal("backlog"),
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("in_review"),
      v.literal("done"),
      v.literal("cancelled")
    ),
    day: v.number(),
    estimatedHours: v.number(),
    actualHours: v.optional(v.number()),
    tools: v.array(v.string()),
    notes: v.string(),
    order: v.number(),
    dueDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "collaborator");

    const now = Date.now();
    const id = await ctx.db.insert("tasks", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });

    // Track activity
    await createActivity(ctx, {
      projectId: args.projectId,
      taskId: id,
      action: "created task",
      details: args.title,
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    phaseId: v.optional(v.id("phases")),
    identifier: v.optional(v.string()),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    deliverable: v.optional(v.string()),
    priority: v.optional(
      v.union(
        v.literal("urgent"),
        v.literal("high"),
        v.literal("medium"),
        v.literal("low"),
        v.literal("none")
      )
    ),
    status: v.optional(
      v.union(
        v.literal("backlog"),
        v.literal("todo"),
        v.literal("in_progress"),
        v.literal("in_review"),
        v.literal("done"),
        v.literal("cancelled")
      )
    ),
    day: v.optional(v.number()),
    estimatedHours: v.optional(v.number()),
    actualHours: v.optional(v.number()),
    tools: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
    order: v.optional(v.number()),
    dueDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Task not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "collaborator");

    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        updates[key] = value;
      }
    }

    // If status changed to "done", set completedAt
    if (fields.status === "done" && existing.status !== "done") {
      updates.completedAt = Date.now();
    }
    // If status changed away from "done", clear completedAt
    if (fields.status && fields.status !== "done" && existing.status === "done") {
      updates.completedAt = undefined;
    }

    await ctx.db.patch(id, updates);

    // Auto-update linked deliverables when task status changes
    if (fields.status && fields.status !== existing.status) {
      const linkedDeliverables = await ctx.db
        .query("deliverables")
        .withIndex("by_taskId", (q) => q.eq("taskId", id))
        .collect();

      for (const deliverable of linkedDeliverables) {
        if (fields.status === "done" && deliverable.status !== "complete") {
          await ctx.db.patch(deliverable._id, { status: "complete" as const });
        } else if (fields.status === "in_review" && deliverable.status !== "complete" && deliverable.status !== "in_review") {
          await ctx.db.patch(deliverable._id, { status: "in_review" as const });
        } else if (fields.status === "in_progress" && deliverable.status === "not_started") {
          await ctx.db.patch(deliverable._id, { status: "in_progress" as const });
        } else if (fields.status !== "done" && existing.status === "done" && deliverable.status === "complete") {
          await ctx.db.patch(deliverable._id, { status: "in_progress" as const });
        }
      }
    }

    // Track significant changes in activity feed
    if (fields.status && fields.status !== existing.status) {
      await createActivity(ctx, {
        projectId: existing.projectId,
        taskId: id,
        action: `changed status to ${fields.status.replace(/_/g, " ")}`,
        details: existing.title,
      });
    } else if (fields.priority && fields.priority !== existing.priority) {
      await createActivity(ctx, {
        projectId: existing.projectId,
        taskId: id,
        action: `changed priority to ${fields.priority}`,
        details: existing.title,
      });
    } else if (fields.phaseId && fields.phaseId !== existing.phaseId) {
      const newPhase = await ctx.db.get(fields.phaseId);
      await createActivity(ctx, {
        projectId: existing.projectId,
        taskId: id,
        action: `moved to phase`,
        details: `${existing.title} → ${newPhase?.name || "Unknown Phase"}`,
      });
    }

    return id;
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("tasks"),
    status: v.union(
      v.literal("backlog"),
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("in_review"),
      v.literal("done"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Task not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "collaborator");

    const updates: Record<string, unknown> = {
      status: args.status,
      updatedAt: Date.now(),
    };

    // Set completedAt when moving to done
    if (args.status === "done" && existing.status !== "done") {
      updates.completedAt = Date.now();
    }
    // Clear completedAt when moving away from done
    if (args.status !== "done" && existing.status === "done") {
      updates.completedAt = undefined;
    }

    await ctx.db.patch(args.id, updates);

    // Auto-update linked deliverables when task status changes
    if (args.status !== existing.status) {
      const linkedDeliverables = await ctx.db
        .query("deliverables")
        .withIndex("by_taskId", (q) => q.eq("taskId", args.id))
        .collect();

      for (const deliverable of linkedDeliverables) {
        if (args.status === "done" && deliverable.status !== "complete") {
          await ctx.db.patch(deliverable._id, { status: "complete" as const });
        } else if (args.status === "in_review" && deliverable.status !== "complete" && deliverable.status !== "in_review") {
          await ctx.db.patch(deliverable._id, { status: "in_review" as const });
        } else if (args.status === "in_progress" && deliverable.status === "not_started") {
          await ctx.db.patch(deliverable._id, { status: "in_progress" as const });
        } else if (args.status !== "done" && existing.status === "done" && deliverable.status === "complete") {
          await ctx.db.patch(deliverable._id, { status: "in_progress" as const });
        }
      }
    }

    // Track activity for status change
    if (args.status !== existing.status) {
      const actionText = args.status === "done"
        ? "completed task"
        : `changed status to ${args.status.replace(/_/g, " ")}`;

      await createActivity(ctx, {
        projectId: existing.projectId,
        taskId: args.id,
        action: actionText,
        details: existing.title,
      });
    }

    return args.id;
  },
});

export const updatePriority = mutation({
  args: {
    id: v.id("tasks"),
    priority: v.union(
      v.literal("urgent"),
      v.literal("high"),
      v.literal("medium"),
      v.literal("low"),
      v.literal("none")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Task not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "collaborator");

    await ctx.db.patch(args.id, {
      priority: args.priority,
      updatedAt: Date.now(),
    });

    // Track activity for priority change
    if (args.priority !== existing.priority) {
      await createActivity(ctx, {
        projectId: existing.projectId,
        taskId: args.id,
        action: `changed priority to ${args.priority}`,
        details: existing.title,
      });
    }

    return args.id;
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Task not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "owner");

    await ctx.db.delete(args.id);
    return args.id;
  },
});

export const reorder = mutation({
  args: { ids: v.array(v.id("tasks")) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    // Verify access using the first task's projectId
    if (args.ids.length === 0) return;
    const firstTask = await ctx.db.get(args.ids[0]);
    if (!firstTask) throw new Error("Task not found");
    await checkAccess(ctx, firstTask.projectId, identity.subject, "owner");

    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i, updatedAt: Date.now() });
    }
  },
});
