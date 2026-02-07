import { internalQuery } from "../_generated/server";
import { v } from "convex/values";

// Internal queries used by AI generation actions to fetch data.
// These bypass auth checks since they're only called from internal actions.

export const getPhase = internalQuery({
  args: { phaseId: v.id("phases") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.phaseId);
  },
});

export const getPhasesByProject = internalQuery({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("phases")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

export const getProject = internalQuery({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.projectId);
  },
});

export const getTasksByPhaseId = internalQuery({
  args: { phaseId: v.id("phases") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_phaseId", (q) => q.eq("phaseId", args.phaseId))
      .collect();
  },
});
