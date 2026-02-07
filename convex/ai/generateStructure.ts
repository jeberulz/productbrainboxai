"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import { callLLM } from "./llmClient";
import { buildStructurePrompt } from "./promptBuilder";
import { parseStructureResponse, ParseError } from "./parseResponse";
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
      input = JSON.parse(args.projectInput) as ProjectInput;
    } catch (parseError) {
      const message = parseError instanceof Error ? parseError.message : String(parseError);
      console.error("[generateStructure] Failed to parse projectInput:", message);
      await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
        projectId: args.projectId,
        generationStatus: "error",
        generationError: `Invalid project input: ${message}`,
        phaseKey: "structure",
        phaseStatus: "error",
        phaseError: message,
      });
      return;
    }
    const model = args.model as AIModel;

    const { system, user } = buildStructurePrompt(input);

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
          maxTokens: 4000,
        });

        const structure = parseStructureResponse(response.content);

        // Save to DB and trigger Phase 2
        await ctx.runMutation(internal.ai.saveGenerated.saveStructure, {
          projectId: args.projectId,
          phases: structure.phases,
          dailySchedule: structure.dailySchedule,
          identifierPrefix: structure.identifierPrefix,
          projectInput: args.projectInput,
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
        break; // non-ParseError or no retries left — exit loop
      }
    }

    // All retries exhausted — mark as errored
    await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
      projectId: args.projectId,
      generationStatus: "error",
      generationError: `Structure generation failed: ${lastError?.message ?? "Unknown error"}`,
      phaseKey: "structure",
      phaseStatus: "error",
      phaseError: lastError?.message,
    });
  },
});
