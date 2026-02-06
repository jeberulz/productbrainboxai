import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { checkAccess, extractUserId } from "./lib/permissions";

export const getByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    return await ctx.db
      .query("activity")
      .withIndex("by_createdAt", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .take(50);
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
      .query("activity")
      .filter((q) => q.eq(q.field("taskId"), args.taskId))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    projectId: v.id("projects"),
    taskId: v.optional(v.id("tasks")),
    action: v.string(),
    details: v.string(),
    userId: v.string(),
    userName: v.string(),
    userAvatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    // Any project member can create activity entries (collaborator minimum)
    await checkAccess(ctx, args.projectId, identity.subject, "collaborator");

    const userId = extractUserId(identity.subject);
    const id = await ctx.db.insert("activity", {
      ...args,
      // Enforce the userId is the authenticated user
      userId: userId,
      createdAt: Date.now(),
    });
    return id;
  },
});
