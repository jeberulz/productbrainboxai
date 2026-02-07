"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import { callLLM } from "./llmClient";
import { buildTasksPrompt, buildPhaseTasksPrompt } from "./promptBuilder";
import { parseTasksResponse, parsePhaseTasksResponse, ParseError } from "./parseResponse";
import type { AIModel, ProjectInput, GeneratedPhase } from "./types";

const MAX_RETRIES = 1;

/** Parse and validate projectInput JSON. Throws with a clear message on failure. */
function parseProjectInput(raw: string): ProjectInput {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    const msg = e instanceof SyntaxError ? e.message : String(e);
    throw new Error(`Invalid projectInput JSON: ${msg}`);
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("projectInput must be a JSON object");
  }
  const o = parsed as Record<string, unknown>;
  if (
    typeof o.projectName !== "string" ||
    typeof o.projectDescription !== "string" ||
    typeof o.sprintDuration !== "number" ||
    typeof o.includeResearch !== "boolean"
  ) {
    throw new Error(
      "projectInput must include projectName (string), projectDescription (string), sprintDuration (number), includeResearch (boolean)"
    );
  }
  return parsed as ProjectInput;
}

export const generate = internalAction({
  args: {
    projectId: v.id("projects"),
    phaseIds: v.array(v.id("phases")),
    identifierPrefix: v.string(),
    projectInput: v.string(),
    model: v.string(),
  },
  handler: async (ctx, args) => {
    const input = parseProjectInput(args.projectInput);
    const model = args.model as AIModel;

    // Fetch the created phases to include in the prompt
    const phases: GeneratedPhase[] = [];
    for (const phaseId of args.phaseIds) {
      const phase = await ctx.runQuery(internal.ai.queries.getPhase, {
        phaseId,
      });
      if (phase) {
        phases.push({
          name: phase.name,
          description: phase.description,
          order: phase.order,
          color: phase.color,
          startDay: phase.startDay,
          endDay: phase.endDay,
        });
      }
    }

    const { system, user } = buildTasksPrompt(
      input,
      phases,
      args.identifierPrefix
    );

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const prompt =
          attempt > 0
            ? `${user}\n\nIMPORTANT: Your previous response was truncated or invalid JSON. Return ONLY a valid JSON object. Keep task descriptions concise (100-200 words) to fit within output limits. No markdown formatting, no code fences, no explanation text.`
            : user;

        const response = await callLLM({
          model,
          systemPrompt: system,
          userPrompt: prompt,
          maxTokens: 16000,
        });

        const tasksOutput = parseTasksResponse(response.content);

        // Save to DB and trigger Phase 3
        await ctx.runMutation(internal.ai.saveGenerated.saveTasks, {
          projectId: args.projectId,
          phaseIds: args.phaseIds,
          tasks: tasksOutput.tasks.map((t) => ({
            ...t,
            priority: t.priority,
          })),
          deliverables: tasksOutput.deliverables,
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
      }
    }

    // All retries exhausted — mark as errored
    await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
      projectId: args.projectId,
      generationStatus: "error",
      generationError: `Task generation failed: ${lastError?.message ?? "Unknown error"}`,
      phaseKey: "tasks",
      phaseStatus: "error",
      phaseError: lastError?.message,
    });
  },
});

// ---------------------------------------------------------------------------
// Wave-based task generation: one phase at a time
// ---------------------------------------------------------------------------

export const generatePhaseTasksBatch = internalAction({
  args: {
    projectId: v.id("projects"),
    phaseIds: v.array(v.id("phases")),
    phaseIndex: v.number(),
    identifierPrefix: v.string(),
    taskCounter: v.number(),
    deliverableCounter: v.number(),
    projectInput: v.string(),
    model: v.string(),
  },
  handler: async (ctx, args) => {
    const input = parseProjectInput(args.projectInput);
    const model = args.model as AIModel;

    if (!Array.isArray(args.phaseIds) || args.phaseIds.length === 0) {
      throw new Error("phaseIds must be a non-empty array");
    }
    const phaseIndex = args.phaseIndex;
    if (
      typeof phaseIndex !== "number" ||
      !Number.isInteger(phaseIndex) ||
      phaseIndex < 0 ||
      phaseIndex >= args.phaseIds.length
    ) {
      throw new Error(
        `Invalid phaseIndex: ${phaseIndex} (phaseIds length: ${args.phaseIds.length}). Must be 0 <= phaseIndex < phaseIds.length.`
      );
    }
    const phaseId = args.phaseIds[phaseIndex];

    // Check cancellation
    const project = await ctx.runQuery(internal.ai.queries.getProject, {
      projectId: args.projectId,
    });
    if (!project || project.generationStatus === "cancelled") return;

    // Fetch all phases for context
    const allPhases: GeneratedPhase[] = [];
    for (const pid of args.phaseIds) {
      const phase = await ctx.runQuery(internal.ai.queries.getPhase, {
        phaseId: pid,
      });
      if (phase) {
        allPhases.push({
          name: phase.name,
          description: phase.description,
          order: phase.order,
          color: phase.color,
          startDay: phase.startDay,
          endDay: phase.endDay,
        });
      }
    }

    const targetPhase = allPhases[args.phaseIndex];
    if (!targetPhase) {
      throw new Error(
        `Phase at index ${args.phaseIndex} not found in allPhases (length: ${allPhases.length})`
      );
    }

    // Build previous phase summaries for context continuity
    const previousPhaseSummaries: string[] = [];
    for (let i = 0; i < args.phaseIndex; i++) {
      const tasks = await ctx.runQuery(internal.ai.queries.getTasksByPhaseId, {
        phaseId: args.phaseIds[i],
      });
      const taskList = tasks.map((t) => `${t.identifier} "${t.title}"`).join(", ");
      previousPhaseSummaries.push(
        `- Phase ${i + 1} "${allPhases[i].name}" (Days ${allPhases[i].startDay}-${allPhases[i].endDay}): Tasks ${taskList}`
      );
    }

    // Update progress
    await ctx.runMutation(internal.ai.saveGenerated.updateTaskWaveProgress, {
      projectId: args.projectId,
      currentPhaseIndex: args.phaseIndex,
      currentPhaseName: targetPhase.name,
    });

    // Build prompt for this single phase
    const { system, user } = buildPhaseTasksPrompt(
      input,
      allPhases,
      targetPhase,
      args.phaseIndex,
      args.identifierPrefix,
      args.taskCounter,
      previousPhaseSummaries,
    );

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const prompt =
          attempt > 0
            ? `${user}\n\nIMPORTANT: Your previous response was truncated or invalid JSON. Return ONLY a valid JSON object. Keep task descriptions concise (100-200 words) to fit within output limits. No markdown formatting, no code fences, no explanation text.`
            : user;

        const response = await callLLM({
          model,
          systemPrompt: system,
          userPrompt: prompt,
          maxTokens: 8000,
        });

        const output = parsePhaseTasksResponse(response.content);

        // Save this phase's tasks and schedule next wave (or finish)
        await ctx.runMutation(internal.ai.saveGenerated.savePhaseTasksBatch, {
          projectId: args.projectId,
          phaseId,
          phaseIds: args.phaseIds,
          phaseIndex: args.phaseIndex,
          tasks: output.tasks,
          deliverables: output.deliverables,
          taskCounter: args.taskCounter,
          deliverableCounter: args.deliverableCounter,
          identifierPrefix: args.identifierPrefix,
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
      }
    }

    // All retries exhausted — mark as errored with phase context
    await ctx.runMutation(internal.ai.saveGenerated.updateStatus, {
      projectId: args.projectId,
      generationStatus: "error",
      generationError: `Task generation failed at phase "${targetPhase.name}" (${args.phaseIndex + 1}/${args.phaseIds.length}): ${lastError?.message ?? "Unknown error"}`,
      phaseKey: "tasks",
      phaseStatus: "error",
      phaseError: lastError?.message,
    });
  },
});
