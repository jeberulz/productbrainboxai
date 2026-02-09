import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { checkAccess, extractUserId } from "./lib/permissions";
import { createActivity } from "./lib/activity_helpers";
import { collectRecipientUserIds } from "./lib/notification_helpers";
import type { Id } from "./_generated/dataModel";

export const getByParent = query({
  args: { parentId: v.string(), projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    const comments = await ctx.db
      .query("comments")
      .withIndex("by_parentId", (q) => q.eq("parentId", args.parentId))
      .collect();
    return comments.sort((a, b) => a.createdAt - b.createdAt);
  },
});

export const create = mutation({
  args: {
    projectId: v.id("projects"),
    parentType: v.union(v.literal("task"), v.literal("deliverable")),
    parentId: v.string(),
    authorId: v.string(),
    authorName: v.string(),
    authorAvatarUrl: v.optional(v.string()),
    body: v.string(),
    mentions: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    // Viewers cannot comment; collaborators and owners can
    await checkAccess(ctx, args.projectId, identity.subject, "collaborator");

    const userId = extractUserId(identity.subject);
    const now = Date.now();
    const id = await ctx.db.insert("comments", {
      ...args,
      // Enforce that the authorId is the authenticated user
      authorId: userId,
      isEdited: false,
      createdAt: now,
      updatedAt: now,
    });

    // Create notification for each mentioned user
    for (const mentionedUserId of args.mentions) {
      // Don't notify the author about their own mention
      if (mentionedUserId === userId) continue;

      await ctx.db.insert("notifications", {
        userId: mentionedUserId,
        projectId: args.projectId,
        type: "mention",
        title: `${args.authorName} mentioned you`,
        body: args.body.length > 100 ? args.body.slice(0, 100) + "..." : args.body,
        linkType: args.parentType,
        linkId: args.parentId,
        isRead: false,
        createdAt: now,
      });
    }

    // Create "comment" notification for project members not already notified via @mention
    const alreadyNotified = new Set(args.mentions);
    alreadyNotified.add(userId); // don't notify the comment author

    const recipientIds = await collectRecipientUserIds(ctx, args.projectId, userId);
    const truncatedBody =
      args.body.length > 100 ? args.body.slice(0, 100) + "..." : args.body;

    for (const recipientUserId of recipientIds) {
      if (alreadyNotified.has(recipientUserId)) continue;

      await ctx.db.insert("notifications", {
        userId: recipientUserId,
        projectId: args.projectId,
        type: "comment",
        title: `${args.authorName} commented`,
        body: truncatedBody,
        linkType: args.parentType,
        linkId: args.parentId,
        isRead: false,
        createdAt: now,
      });
    }

    // Track activity for comment creation
    let activityDetails = "a task";
    let taskId: Id<"tasks"> | undefined;

    if (args.parentType === "task") {
      const task = await ctx.db.get(args.parentId as Id<"tasks">);
      if (task) {
        activityDetails = task.title;
        taskId = task._id;
      }
    }

    await createActivity(ctx, {
      projectId: args.projectId,
      taskId: taskId,
      action: "commented on",
      details: activityDetails,
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("comments"),
    body: v.string(),
    mentions: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Comment not found");

    // Check project access first (at least collaborator)
    const { role } = await checkAccess(ctx, existing.projectId, identity.subject, "collaborator");

    // Only the comment author or a project owner can edit
    if (existing.authorId !== userId && role !== "owner") {
      throw new Error("Only the comment author or project owner can edit this comment");
    }

    await ctx.db.patch(args.id, {
      body: args.body,
      mentions: args.mentions,
      isEdited: true,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

export const remove = mutation({
  args: { id: v.id("comments") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Comment not found");

    // Check project access first (at least collaborator)
    const { role } = await checkAccess(ctx, existing.projectId, identity.subject, "collaborator");

    // Only the comment author or a project owner can delete
    if (existing.authorId !== userId && role !== "owner") {
      throw new Error("Only the comment author or project owner can delete this comment");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});
