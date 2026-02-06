import { query } from "./_generated/server";
import { v } from "convex/values";
import { extractUserId } from "./lib/permissions";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    const userId = extractUserId(identity.subject);
    return {
      id: userId,
      name: identity.name ?? undefined,
      email: identity.email ?? undefined,
      pictureUrl: identity.pictureUrl ?? undefined,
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
