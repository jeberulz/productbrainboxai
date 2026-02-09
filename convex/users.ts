import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { extractUserId } from "./lib/permissions";
import type { Id } from "./_generated/dataModel";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    const userId = extractUserId(identity.subject);

    // Look up actual user record from database
    const user = await ctx.db.get(userId as Id<"users">);

    // Fallback to identity if user record not found
    // Use email prefix as last resort for display name
    const emailPrefix = identity.email?.split("@")[0];

    return {
      id: userId,
      name: user?.name ?? identity.name ?? emailPrefix ?? undefined,
      email: user?.email ?? identity.email ?? undefined,
      pictureUrl: user?.pictureUrl ?? identity.pictureUrl ?? undefined,
    };
  },
});

// Debug query to see identity subject
export const debugIdentity = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return { error: "Not authenticated" };
    }

    return {
      subject: identity.subject,
      email: identity.email,
      name: identity.name,
      fullIdentity: JSON.stringify(identity),
    };
  },
});

/**
 * Send welcome email if the user is new and hasn't received one yet.
 * Called once from the frontend after auth completes.
 */
export const sendWelcomeEmailIfNeeded = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;

    const userId = extractUserId(identity.subject);
    const user = await ctx.db.get(userId as Id<"users">);
    if (!user) return;

    // Already sent
    if (user.welcomeEmailSent) return;

    // Only send for recently created users (within last 5 minutes)
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    if (user._creationTime < fiveMinutesAgo) return;

    // Mark as sent immediately to prevent duplicates
    await ctx.db.patch(user._id, { welcomeEmailSent: true });

    const email = user.email ?? identity.email;
    if (!email) return;

    await ctx.scheduler.runAfter(0, internal.emails.sendWelcomeEmail, {
      toEmail: email,
      toName: user.name ?? identity.name ?? "there",
    });
  },
});

export const getUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    // For now, return basic info based on the user identity
    // This can be expanded when a dedicated users table is added
    if (identity.subject === args.userId) {
      return {
        id: identity.subject,
        name: identity.name ?? undefined,
        email: identity.email ?? undefined,
        pictureUrl: identity.pictureUrl ?? undefined,
      };
    }

    return null;
  },
});
