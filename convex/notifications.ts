import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { extractUserId, checkAccess } from "./lib/permissions";

export const getByUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .take(50);

    // Join project slugs for deep-linking
    const results = await Promise.all(
      notifications.map(async (n) => {
        const project = await ctx.db.get(n.projectId);
        return { ...n, projectSlug: project?.slug ?? null };
      })
    );
    return results;
  },
});

export const getUnreadCount = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_userId_unread", (q) =>
        q.eq("userId", userId).eq("isRead", false)
      )
      .collect();
    return unread.length;
  },
});

export const markAsRead = mutation({
  args: { id: v.id("notifications") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Notification not found");

    // Users can only mark their own notifications as read
    if (existing.userId !== userId) {
      throw new Error("Access denied");
    }

    await ctx.db.patch(args.id, { isRead: true });
    return args.id;
  },
});

export const markAllAsRead = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_userId_unread", (q) =>
        q.eq("userId", userId).eq("isRead", false)
      )
      .collect();

    for (const notification of unread) {
      await ctx.db.patch(notification._id, { isRead: true });
    }

    return unread.length;
  },
});

export const create = mutation({
  args: {
    userId: v.string(),
    projectId: v.id("projects"),
    type: v.union(
      v.literal("mention"),
      v.literal("comment"),
      v.literal("status_change"),
      v.literal("deliverable_complete"),
      v.literal("invite")
    ),
    title: v.string(),
    body: v.string(),
    linkType: v.union(
      v.literal("task"),
      v.literal("deliverable"),
      v.literal("project"),
      v.literal("invite")
    ),
    linkId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    // Validate projectId exists and calling user has access
    const userId = extractUserId(identity.subject);
    await checkAccess(ctx, args.projectId, userId, "viewer");

    const id = await ctx.db.insert("notifications", {
      ...args,
      isRead: false,
      createdAt: Date.now(),
    });
    return id;
  },
});
