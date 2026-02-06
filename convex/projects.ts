import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { checkAccess, extractUserId } from "./lib/permissions";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);

    // Get projects the user owns
    const ownedProjects = await ctx.db
      .query("projects")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    // Get projects the user is a member of (accepted)
    const memberships = await ctx.db
      .query("projectMembers")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "accepted"))
      .collect();

    const memberProjectIds = new Set(
      memberships.map((m) => m.projectId.toString())
    );

    // Fetch member projects that aren't already in owned list
    const memberProjects = [];
    for (const membership of memberships) {
      if (!ownedProjects.some((p) => p._id === membership.projectId)) {
        const project = await ctx.db.get(membership.projectId);
        if (project) memberProjects.push(project);
      }
    }

    return [...ownedProjects, ...memberProjects];
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (!project) return null;
    await checkAccess(ctx, project._id, identity.subject, "viewer");

    return project;
  },
});

export const getById = query({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const project = await ctx.db.get(args.id);
    if (!project) return null;
    await checkAccess(ctx, project._id, identity.subject, "viewer");

    return project;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    slug: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("archived"),
      v.literal("completed")
    ),
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const now = Date.now();
    const id = await ctx.db.insert("projects", {
      ...args,
      userId: userId,
      createdAt: now,
      updatedAt: now,
    });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("projects"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    slug: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("archived"),
        v.literal("completed")
      )
    ),
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.id, identity.subject, "owner");

    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Project not found");

    // Build update object with only provided fields
    const updates: Record<string, unknown> = { updatedAt: Date.now() };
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
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.id, identity.subject, "owner");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Project not found");

    // Delete all related phases
    const phases = await ctx.db
      .query("phases")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const phase of phases) {
      await ctx.db.delete(phase._id);
    }

    // Delete all related tasks
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const task of tasks) {
      await ctx.db.delete(task._id);
    }

    // Delete all related deliverables
    const deliverables = await ctx.db
      .query("deliverables")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const deliverable of deliverables) {
      await ctx.db.delete(deliverable._id);
    }

    // Delete all related research
    const research = await ctx.db
      .query("research")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const item of research) {
      await ctx.db.delete(item._id);
    }

    // Delete all related daily schedules
    const schedules = await ctx.db
      .query("dailySchedule")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const schedule of schedules) {
      await ctx.db.delete(schedule._id);
    }

    // Delete all related activity entries
    const activities = await ctx.db
      .query("activity")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const activity of activities) {
      await ctx.db.delete(activity._id);
    }

    // Delete all related project members
    const members = await ctx.db
      .query("projectMembers")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const member of members) {
      await ctx.db.delete(member._id);
    }

    // Delete all related comments
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const comment of comments) {
      await ctx.db.delete(comment._id);
    }

    // Delete the project itself
    await ctx.db.delete(args.id);
    return args.id;
  },
});
