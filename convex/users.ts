import { query } from "./_generated/server";
import { v } from "convex/values";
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
