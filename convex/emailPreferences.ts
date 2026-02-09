import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { extractUserId } from "./lib/permissions";

/**
 * Get the current user's email notification preferences.
 * Returns global preferences, or project-specific if projectId is given.
 */
export const get = query({
  args: {
    projectId: v.optional(v.id("projects")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return { inviteEmails: true, activityEmails: true };
    }

    const userId = extractUserId(identity.subject);

    // Look up project-specific or global preferences
    const pref = await ctx.db
      .query("emailPreferences")
      .withIndex("by_userId_projectId", (q) =>
        q.eq("userId", userId).eq("projectId", args.projectId)
      )
      .first();

    // Return defaults if no preferences saved yet
    if (!pref) {
      return {
        inviteEmails: true,
        activityEmails: true,
        weeklyDigestEmails: true,
        mentionEmails: true,
        commentEmails: true,
      };
    }

    return {
      inviteEmails: pref.inviteEmails,
      activityEmails: pref.activityEmails,
      weeklyDigestEmails: pref.weeklyDigestEmails ?? true,
      mentionEmails: pref.mentionEmails ?? true,
      commentEmails: pref.commentEmails ?? true,
    };
  },
});

/**
 * Update email notification preferences.
 * Pass projectId to set project-specific overrides, or omit for global defaults.
 */
export const update = mutation({
  args: {
    projectId: v.optional(v.id("projects")),
    inviteEmails: v.boolean(),
    activityEmails: v.boolean(),
    weeklyDigestEmails: v.optional(v.boolean()),
    mentionEmails: v.optional(v.boolean()),
    commentEmails: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);

    const existing = await ctx.db
      .query("emailPreferences")
      .withIndex("by_userId_projectId", (q) =>
        q.eq("userId", userId).eq("projectId", args.projectId)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        inviteEmails: args.inviteEmails,
        activityEmails: args.activityEmails,
        weeklyDigestEmails: args.weeklyDigestEmails ?? existing.weeklyDigestEmails ?? true,
        mentionEmails: args.mentionEmails ?? existing.mentionEmails ?? true,
        commentEmails: args.commentEmails ?? existing.commentEmails ?? true,
      });
      return existing._id;
    }

    return await ctx.db.insert("emailPreferences", {
      userId,
      projectId: args.projectId,
      inviteEmails: args.inviteEmails,
      activityEmails: args.activityEmails,
      weeklyDigestEmails: args.weeklyDigestEmails ?? true,
      mentionEmails: args.mentionEmails ?? true,
      commentEmails: args.commentEmails ?? true,
    });
  },
});
