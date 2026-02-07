"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import { callLLM } from "./llmClient";
import { buildResearchPrompt } from "./promptBuilder";
import { parseResearchResponse, ParseError } from "./parseResponse";
import type { AIModel, ProjectInput } from "./types";

const MAX_RETRIES = 1;

export const generate = internalAction({
  args: {
    projectId: v.id("projects"),
    projectInput: v.string(),
    model: v.string(),
  },
  handler: async (ctx, args) => {
    let input: ProjectInput;
    try {
      input = JSON.parse(args.projectInput);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Failed to parse projectInput:", message);
      await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
        projectId: args.projectId,
        generationStatus: "error",
        generationError: `Research generation failed: invalid projectInput JSON — ${message}`,
        phaseKey: "research",
        phaseStatus: "error",
        phaseError: `Invalid projectInput JSON: ${message}`,
      });
      return;
    }
    const model = args.model as AIModel;

    // Check if research is needed
    if (!input.includeResearch) {
      // Mark research as done and complete generation
      await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
        projectId: args.projectId,
        generationStatus: "complete",
        phaseKey: "research",
        phaseStatus: "done",
      });
      return;
    }

    // Build a summary of phases for context
    const phases = await ctx.runQuery(internal.ai.queries.getPhasesByProject, {
      projectId: args.projectId,
    });
    const phasesSummary = phases
      .map(
        (p) =>
          `- ${p.name} (Days ${p.startDay}-${p.endDay}): ${p.description}`
      )
      .join("\n");

    const { system, user } = buildResearchPrompt(input, phasesSummary);

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const prompt =
          attempt > 0
            ? `${user}\n\nIMPORTANT: Your previous response was invalid JSON. Please ensure you return ONLY a valid JSON object with no markdown formatting, no code fences, and no explanation text.`
            : user;

        const response = await callLLM({
          model,
          systemPrompt: system,
          userPrompt: prompt,
          maxTokens: 16000,
        });

        const research = parseResearchResponse(response.content);

        // Save to DB (this will mark generation as complete)
        await ctx.runMutation(internal.ai.saveGenerated.saveResearch, {
          projectId: args.projectId,
          competitors: research.competitors,
          heuristics: research.heuristics,
          personas: research.personas,
          references: research.references,
          model: args.model,
          usage: {
            inputTokens: response.usage.inputTokens,
            outputTokens: response.usage.outputTokens,
          },
        });

        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (error instanceof ParseError && attempt < MAX_RETRIES) {
          continue;
        }
      }
    }

    // All retries exhausted — mark as errored
    await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
      projectId: args.projectId,
      generationStatus: "error",
      generationError: `Research generation failed: ${lastError?.message ?? "Unknown error"}`,
      phaseKey: "research",
      phaseStatus: "error",
      phaseError: lastError?.message,
    });
  },
});
