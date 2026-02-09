"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import { callLLM } from "./llmClient";
import { buildResearchPrompt } from "./promptBuilder";
import { parseResearchResponse, ParseError } from "./parseResponse";
import type { AIModel, ProjectInput } from "./types";

const MAX_RETRIES = 2;

export const generate = internalAction({
  args: {
    projectId: v.id("projects"),
    projectInput: v.string(),
    model: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      let input: ProjectInput;
      try {
        input = JSON.parse(args.projectInput);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[generateResearch] Failed to parse projectInput:", message);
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
              ? `${user}\n\nIMPORTANT: Your previous response was truncated or invalid JSON. Return ONLY a valid JSON object. Be concise — keep each content field under 200 words. No markdown wrapping, no code fences, no explanation text.`
              : user;

          const response = await callLLM({
            model,
            systemPrompt: system,
            userPrompt: prompt,
            maxTokens: 16000,
          });

          if (response.finishReason === "max_tokens" || response.finishReason === "length") {
            console.warn(
              `[generateResearch] Response truncated (finishReason: ${response.finishReason}). ` +
              `Output tokens: ${response.usage.outputTokens}. Will attempt to parse partial data.`
            );
          }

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
          console.error(
            `[generateResearch] Attempt ${attempt + 1}/${MAX_RETRIES + 1} failed:`,
            lastError.message
          );

          if (error instanceof ParseError && attempt < MAX_RETRIES) {
            continue;
          }

          // Exit loop for non-ParseError errors (don't retry)
          if (!(error instanceof ParseError)) {
            break;
          }
        }
      }

      // All retries exhausted — mark as errored
      console.error("[generateResearch] All retries exhausted. Last error:", lastError?.message);
      await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
        projectId: args.projectId,
        generationStatus: "error",
        generationError: `Research generation failed: ${lastError?.message ?? "Unknown error"}`,
        phaseKey: "research",
        phaseStatus: "error",
        phaseError: lastError?.message,
      });
    } catch (outerError) {
      // Safety net: if ANYTHING throws outside the retry loop (e.g. phases query,
      // status update), always set error status so the project never gets stuck
      const message = outerError instanceof Error
        ? outerError.message
        : String(outerError);
      console.error("[generateResearch] Unhandled error:", message);

      try {
        await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
          projectId: args.projectId,
          generationStatus: "error",
          generationError: `Research generation failed: ${message}`,
          phaseKey: "research",
          phaseStatus: "error",
          phaseError: message,
        });
      } catch (statusError) {
        console.error(
          "[generateResearch] Failed to update error status:",
          statusError instanceof Error ? statusError.message : String(statusError)
        );
      }
    }
  },
});
