"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import type { AIModel, ProjectInput } from "./types";
import { getProvider } from "./types";

export const startGeneration = internalAction({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    // Fetch project details
    const project = await ctx.runQuery(internal.ai.queries.getProject, {
      projectId: args.projectId,
    });

    if (!project) {
      throw new Error("Project not found");
    }

    if (project.generationStatus === "cancelled") {
      return;
    }

    const model = (project.aiModel ?? "claude-sonnet-4") as AIModel;
    const provider = getProvider(model);

    // Validate that the required API key is available
    const keyEnvVar =
      provider === "anthropic" ? "ANTHROPIC_API_KEY" : "OPENAI_API_KEY";
    if (!process.env[keyEnvVar]) {
      await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
        projectId: args.projectId,
        generationStatus: "error",
        generationError: `Missing ${keyEnvVar} environment variable. Set it via: npx convex env set ${keyEnvVar} <your-key>`,
        phaseKey: "structure",
        phaseStatus: "error",
        phaseError: `Missing ${keyEnvVar}`,
      });
      return;
    }

    // Build the project input object for prompts
    const projectInput: ProjectInput = {
      projectName: project.name,
      projectDescription: project.description,
      sprintDuration: project.sprintDuration ?? 14,
      projectType: project.projectType ?? undefined,
      focusAreas: project.focusAreas ?? undefined,
      targetAudience: project.targetAudience ?? undefined,
      knownCompetitors: project.knownCompetitors ?? undefined,
      includeResearch: project.includeResearch !== false,
    };

    // Update status to generating_structure with structure phase in_progress
    await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
      projectId: args.projectId,
      generationStatus: "generating_structure",
      phaseKey: "structure",
      phaseStatus: "in_progress",
    });

    // Schedule Phase 1: Structure generation (runs as its own action with its own timeout budget)
    await ctx.scheduler.runAfter(0, internal.ai.generateStructure.generate, {
      projectId: args.projectId,
      projectInput: JSON.stringify(projectInput),
      model,
    });
  },
});
