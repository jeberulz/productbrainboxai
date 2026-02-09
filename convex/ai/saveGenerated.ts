import { internalMutation } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import type { Id } from "../_generated/dataModel";
import type {
  GeneratedPhase,
  GeneratedScheduleDay,
  GeneratedTask,
  GeneratedDeliverable,
  GeneratedResearchEntry,
} from "./types";
import { calculateCost } from "./pricing";

// ---------------------------------------------------------------------------
// Helper: validate/normalize project start date; fallback to createdAt date
// ---------------------------------------------------------------------------

function getValidProjectStartDate(project: {
  startDate?: string | null;
  createdAt: number;
}): string {
  const raw = project.startDate;
  if (raw != null && typeof raw === "string" && raw.trim() !== "") {
    const parsed = new Date(raw.trim() + "T00:00:00");
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().split("T")[0];
    }
  }
  return new Date(project.createdAt).toISOString().split("T")[0];
}

// ---------------------------------------------------------------------------
// Helper: compute dates from startDate + day number (skip weekends)
// ---------------------------------------------------------------------------

function computeDate(startDate: string, dayNumber: number): string {
  const start = new Date(startDate + "T00:00:00");
  let currentDay = 0;
  const date = new Date(start);

  while (currentDay < dayNumber) {
    if (currentDay > 0) {
      date.setDate(date.getDate() + 1);
    }
    const dow = date.getDay();
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dow === 0 || dow === 6) {
      date.setDate(date.getDate() + 1);
      continue;
    }
    currentDay++;
  }

  return date.toISOString().split("T")[0];
}

// ---------------------------------------------------------------------------
// Update generation status helper
// ---------------------------------------------------------------------------

export const updateStatus = internalMutation({
  args: {
    projectId: v.id("projects"),
    generationStatus: v.string(),
    generationError: v.optional(v.string()),
    phaseKey: v.optional(v.string()),
    phaseStatus: v.optional(v.string()),
    phaseError: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found");

    const updates: Record<string, unknown> = {
      generationStatus: args.generationStatus,
      updatedAt: Date.now(),
    };

    if (args.generationError !== undefined) {
      updates.generationError = args.generationError;
    }

    // Update specific phase status if provided
    if (args.phaseKey && args.phaseStatus) {
      const existingPhases = project.generationPhases ?? {
        structure: { status: "pending" },
        tasks: { status: "pending" },
        research: { status: "pending" },
      };
      const existingPhaseData = (existingPhases as Record<string, unknown>)[args.phaseKey] ?? {};
      const phaseUpdate: Record<string, unknown> = {
        ...(existingPhaseData as Record<string, unknown>),
        status: args.phaseStatus,
      };
      if (args.phaseError) {
        phaseUpdate.error = args.phaseError;
      }
      updates.generationPhases = {
        ...existingPhases,
        [args.phaseKey]: phaseUpdate,
      };
    }

    await ctx.db.patch(args.projectId, updates);
  },
});

// ---------------------------------------------------------------------------
// Update task wave progress (called before each phase wave LLM call)
// ---------------------------------------------------------------------------

export const updateTaskWaveProgress = internalMutation({
  args: {
    projectId: v.id("projects"),
    currentPhaseIndex: v.number(),
    currentPhaseName: v.string(),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) return;

    const existingPhases = project.generationPhases ?? {
      structure: { status: "done" },
      tasks: { status: "in_progress" },
      research: { status: "pending" },
    };

    await ctx.db.patch(args.projectId, {
      generationPhases: {
        ...existingPhases,
        tasks: {
          ...existingPhases.tasks,
          currentPhaseIndex: args.currentPhaseIndex,
          currentPhaseName: args.currentPhaseName,
        },
      },
      updatedAt: Date.now(),
    });
  },
});

// ---------------------------------------------------------------------------
// Save Phase 1: Structure (phases + daily schedule)
// ---------------------------------------------------------------------------

export const saveStructure = internalMutation({
  args: {
    projectId: v.id("projects"),
    phases: v.array(
      v.object({
        name: v.string(),
        description: v.string(),
        order: v.number(),
        color: v.string(),
        startDay: v.number(),
        endDay: v.number(),
      })
    ),
    dailySchedule: v.array(
      v.object({
        day: v.number(),
        phase: v.string(),
        morningBlock: v.string(),
        afternoonBlock: v.string(),
        deliverables: v.string(),
        totalHours: v.number(),
      })
    ),
    identifierPrefix: v.string(),
    projectInput: v.string(),
    model: v.string(),
    usage: v.optional(v.object({
      inputTokens: v.number(),
      outputTokens: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found");

    // Check if generation was cancelled
    if (project.generationStatus === "cancelled") return;

    const startDate = getValidProjectStartDate(project);

    // Insert phases
    const phaseIds: Id<"phases">[] = [];
    for (const phase of args.phases) {
      const phaseId = await ctx.db.insert("phases", {
        projectId: args.projectId,
        name: phase.name,
        description: phase.description,
        order: phase.order,
        color: phase.color,
        startDay: phase.startDay,
        endDay: phase.endDay,
      });
      phaseIds.push(phaseId);
    }

    // Insert daily schedule
    for (const day of args.dailySchedule) {
      await ctx.db.insert("dailySchedule", {
        projectId: args.projectId,
        day: day.day,
        date: computeDate(startDate, day.day),
        phase: day.phase,
        morningBlock: day.morningBlock,
        afternoonBlock: day.afternoonBlock,
        deliverables: day.deliverables,
        totalHours: day.totalHours,
      });
    }

    // Update project: mark structure phase as done, move to generating_tasks
    const existingPhases = project.generationPhases ?? {
      structure: { status: "pending" },
      tasks: { status: "pending" },
      research: { status: "pending" },
    };
    await ctx.db.patch(args.projectId, {
      generationStatus: "generating_tasks",
      generationPhases: {
        ...existingPhases,
        structure: { status: "done" },
        tasks: {
          status: "in_progress",
          totalPhases: phaseIds.length,
          completedPhases: 0,
          totalTasksGenerated: 0,
          totalDeliverablesGenerated: 0,
        },
      },
      updatedAt: Date.now(),
    });

    // Record token usage
    if (args.usage) {
      await ctx.db.insert("generationUsage", {
        projectId: args.projectId,
        userId: project.userId,
        phase: "structure",
        model: args.model,
        inputTokens: args.usage.inputTokens,
        outputTokens: args.usage.outputTokens,
        cost: calculateCost(args.model, args.usage.inputTokens, args.usage.outputTokens),
        createdAt: Date.now(),
      });
    }

    // Schedule Phase 2: generate tasks (wave-based, one phase at a time)
    await ctx.scheduler.runAfter(0, internal.ai.generateTasks.generatePhaseTasksBatch, {
      projectId: args.projectId,
      phaseIds,
      phaseIndex: 0,
      identifierPrefix: args.identifierPrefix,
      taskCounter: 0,
      deliverableCounter: 0,
      projectInput: args.projectInput,
      model: args.model,
    });
  },
});

// ---------------------------------------------------------------------------
// Save Phase 2: Tasks + Deliverables
// ---------------------------------------------------------------------------

export const saveTasks = internalMutation({
  args: {
    projectId: v.id("projects"),
    phaseIds: v.array(v.id("phases")),
    tasks: v.array(
      v.object({
        identifier: v.string(),
        day: v.number(),
        phaseIndex: v.number(),
        title: v.string(),
        description: v.string(),
        deliverable: v.string(),
        priority: v.string(),
        estimatedHours: v.number(),
        tools: v.array(v.string()),
        notes: v.string(),
      })
    ),
    deliverables: v.array(
      v.object({
        name: v.string(),
        category: v.string(),
        format: v.string(),
        dayDue: v.number(),
        phaseIndex: v.number(),
        taskIdentifier: v.optional(v.string()),
      })
    ),
    projectInput: v.string(),
    model: v.string(),
    usage: v.optional(v.object({
      inputTokens: v.number(),
      outputTokens: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found");

    if (project.generationStatus === "cancelled") return;

    const now = Date.now();

    // Insert tasks and build identifier → taskId lookup
    const taskIdByIdentifier = new Map<string, Id<"tasks">>();
    for (let i = 0; i < args.tasks.length; i++) {
      const task = args.tasks[i];
      const phaseId = args.phaseIds[task.phaseIndex];
      if (!phaseId) continue;

      // Validate priority is a valid enum value
      const priority = (["urgent", "high", "medium"].includes(task.priority)
        ? task.priority
        : "medium") as "urgent" | "high" | "medium" | "low" | "none";

      const taskId = await ctx.db.insert("tasks", {
        projectId: args.projectId,
        phaseId,
        identifier: task.identifier,
        title: task.title,
        description: task.description,
        deliverable: task.deliverable,
        priority,
        status: "backlog",
        day: task.day,
        estimatedHours: task.estimatedHours,
        tools: task.tools,
        notes: task.notes,
        order: i,
        createdAt: now,
        updatedAt: now,
      });
      taskIdByIdentifier.set(task.identifier, taskId);
    }

    // Insert deliverables with task linkage
    for (let i = 0; i < args.deliverables.length; i++) {
      const d = args.deliverables[i];
      const phaseId = args.phaseIds[d.phaseIndex];
      if (!phaseId) continue;

      const linkedTaskId = d.taskIdentifier
        ? taskIdByIdentifier.get(d.taskIdentifier)
        : undefined;

      await ctx.db.insert("deliverables", {
        projectId: args.projectId,
        phaseId,
        name: d.name,
        format: d.format,
        status: "not_started",
        dayDue: d.dayDue,
        order: i,
        ...(linkedTaskId ? { taskId: linkedTaskId } : {}),
      });
    }

    // Record token usage
    if (args.usage) {
      await ctx.db.insert("generationUsage", {
        projectId: args.projectId,
        userId: project.userId,
        phase: "tasks",
        model: args.model,
        inputTokens: args.usage.inputTokens,
        outputTokens: args.usage.outputTokens,
        cost: calculateCost(args.model, args.usage.inputTokens, args.usage.outputTokens),
        createdAt: Date.now(),
      });
    }

    // Update project status
    const existingPhases = project.generationPhases ?? {
      structure: { status: "done" },
      tasks: { status: "pending" },
      research: { status: "pending" },
    };

    const includeResearch = project.includeResearch !== false;

    if (includeResearch) {
      await ctx.db.patch(args.projectId, {
        generationStatus: "generating_research",
        generationPhases: {
          ...existingPhases,
          tasks: { status: "done" },
          research: { status: "in_progress" },
        },
        updatedAt: Date.now(),
      });

      // Schedule Phase 3: generate research
      await ctx.scheduler.runAfter(0, internal.ai.generateResearch.generate, {
        projectId: args.projectId,
        projectInput: args.projectInput,
        model: args.model,
      });
    } else {
      // No research — mark as complete
      await ctx.db.patch(args.projectId, {
        generationStatus: "complete",
        generationPhases: {
          ...existingPhases,
          tasks: { status: "done" },
          research: { status: "done" },
        },
        generationCompletedAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  },
});

// ---------------------------------------------------------------------------
// Save Phase 2B: Per-phase wave tasks + deliverables
// ---------------------------------------------------------------------------

export const savePhaseTasksBatch = internalMutation({
  args: {
    projectId: v.id("projects"),
    phaseId: v.id("phases"),
    phaseIds: v.array(v.id("phases")),
    phaseIndex: v.number(),
    tasks: v.array(
      v.object({
        identifier: v.string(),
        day: v.number(),
        title: v.string(),
        description: v.string(),
        deliverable: v.string(),
        priority: v.string(),
        estimatedHours: v.number(),
        tools: v.array(v.string()),
        notes: v.string(),
      })
    ),
    deliverables: v.array(
      v.object({
        name: v.string(),
        category: v.string(),
        format: v.string(),
        dayDue: v.number(),
        taskIdentifier: v.optional(v.string()),
      })
    ),
    taskCounter: v.number(),
    deliverableCounter: v.number(),
    identifierPrefix: v.string(),
    projectInput: v.string(),
    model: v.string(),
    usage: v.optional(v.object({
      inputTokens: v.number(),
      outputTokens: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found");

    // Guard against cancellation and race with Reset
    if (project.generationStatus === "cancelled") return;
    if (project.generationStatus !== "generating_tasks") return;

    const now = Date.now();

    // Insert tasks with force-corrected identifiers and build lookup map
    const taskIdByIdentifier = new Map<string, Id<"tasks">>();
    for (let i = 0; i < args.tasks.length; i++) {
      const task = args.tasks[i];
      const priority = (["urgent", "high", "medium"].includes(task.priority)
        ? task.priority
        : "medium") as "urgent" | "high" | "medium" | "low" | "none";

      const correctedIdentifier = `${args.identifierPrefix}-${String(args.taskCounter + i + 1).padStart(3, "0")}`;

      const taskId = await ctx.db.insert("tasks", {
        projectId: args.projectId,
        phaseId: args.phaseId,
        identifier: correctedIdentifier,
        title: task.title,
        description: task.description,
        deliverable: task.deliverable,
        priority,
        status: "backlog",
        day: task.day,
        estimatedHours: task.estimatedHours,
        tools: task.tools,
        notes: task.notes,
        order: args.taskCounter + i,
        createdAt: now,
        updatedAt: now,
      });
      // Map both the LLM-provided identifier and corrected identifier
      taskIdByIdentifier.set(task.identifier, taskId);
      taskIdByIdentifier.set(correctedIdentifier, taskId);
    }

    // Insert deliverables with task linkage
    for (let i = 0; i < args.deliverables.length; i++) {
      const d = args.deliverables[i];
      const linkedTaskId = d.taskIdentifier
        ? taskIdByIdentifier.get(d.taskIdentifier)
        : undefined;

      await ctx.db.insert("deliverables", {
        projectId: args.projectId,
        phaseId: args.phaseId,
        name: d.name,
        format: d.format,
        status: "not_started",
        dayDue: d.dayDue,
        order: args.deliverableCounter + i,
        ...(linkedTaskId ? { taskId: linkedTaskId } : {}),
      });
    }

    // Record token usage
    if (args.usage) {
      await ctx.db.insert("generationUsage", {
        projectId: args.projectId,
        userId: project.userId,
        phase: "tasks",
        model: args.model,
        inputTokens: args.usage.inputTokens,
        outputTokens: args.usage.outputTokens,
        cost: calculateCost(args.model, args.usage.inputTokens, args.usage.outputTokens),
        createdAt: Date.now(),
      });
    }

    // Update counters
    const newTaskCounter = args.taskCounter + args.tasks.length;
    const newDeliverableCounter = args.deliverableCounter + args.deliverables.length;
    const completedPhases = args.phaseIndex + 1;
    const totalPhases = args.phaseIds.length;
    const isLastPhase = completedPhases >= totalPhases;

    const existingGenPhases = project.generationPhases ?? {
      structure: { status: "done" },
      tasks: { status: "in_progress" },
      research: { status: "pending" },
    };

    if (isLastPhase) {
      const includeResearch = project.includeResearch !== false;

      if (includeResearch) {
        await ctx.db.patch(args.projectId, {
          generationStatus: "generating_research",
          generationPhases: {
            ...existingGenPhases,
            tasks: {
              status: "done",
              totalPhases,
              completedPhases,
              totalTasksGenerated: newTaskCounter,
              totalDeliverablesGenerated: newDeliverableCounter,
            },
            research: { status: "in_progress" },
          },
          updatedAt: now,
        });

        await ctx.scheduler.runAfter(0, internal.ai.generateResearch.generate, {
          projectId: args.projectId,
          projectInput: args.projectInput,
          model: args.model,
        });
      } else {
        await ctx.db.patch(args.projectId, {
          generationStatus: "complete",
          generationPhases: {
            ...existingGenPhases,
            tasks: {
              status: "done",
              totalPhases,
              completedPhases,
              totalTasksGenerated: newTaskCounter,
              totalDeliverablesGenerated: newDeliverableCounter,
            },
            research: { status: "done" },
          },
          generationCompletedAt: now,
          updatedAt: now,
        });
      }
    } else {
      // More phases to go — update progress and schedule next wave
      await ctx.db.patch(args.projectId, {
        generationPhases: {
          ...existingGenPhases,
          tasks: {
            status: "in_progress",
            totalPhases,
            completedPhases,
            totalTasksGenerated: newTaskCounter,
            totalDeliverablesGenerated: newDeliverableCounter,
          },
        },
        updatedAt: now,
      });

      await ctx.scheduler.runAfter(0, internal.ai.generateTasks.generatePhaseTasksBatch, {
        projectId: args.projectId,
        phaseIds: args.phaseIds,
        phaseIndex: args.phaseIndex + 1,
        identifierPrefix: args.identifierPrefix,
        taskCounter: newTaskCounter,
        deliverableCounter: newDeliverableCounter,
        projectInput: args.projectInput,
        model: args.model,
      });
    }
  },
});

// ---------------------------------------------------------------------------
// Save Phase 3: Research Brief
// ---------------------------------------------------------------------------

export const saveResearch = internalMutation({
  args: {
    projectId: v.id("projects"),
    competitors: v.array(
      v.object({
        title: v.string(),
        content: v.string(),
        tags: v.optional(v.array(v.string())),
      })
    ),
    heuristics: v.array(
      v.object({
        title: v.string(),
        content: v.string(),
        tags: v.optional(v.array(v.string())),
      })
    ),
    personas: v.array(
      v.object({
        title: v.string(),
        content: v.string(),
        tags: v.optional(v.array(v.string())),
      })
    ),
    references: v.array(
      v.object({
        title: v.string(),
        content: v.string(),
        tags: v.optional(v.array(v.string())),
      })
    ),
    model: v.string(),
    usage: v.optional(v.object({
      inputTokens: v.number(),
      outputTokens: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found");

    if (project.generationStatus === "cancelled") return;

    // Log partial data warnings
    const categories = [
      { name: "competitors", data: args.competitors },
      { name: "heuristics", data: args.heuristics },
      { name: "personas", data: args.personas },
      { name: "references", data: args.references },
    ];
    for (const cat of categories) {
      if (cat.data.length === 0) {
        console.warn(`[saveResearch] Empty ${cat.name} array — partial data saved`);
      }
    }

    // Insert competitors
    for (let i = 0; i < args.competitors.length; i++) {
      const entry = args.competitors[i];
      await ctx.db.insert("research", {
        projectId: args.projectId,
        category: "competitor",
        title: entry.title,
        content: entry.content,
        tags: entry.tags ?? [],
        order: i,
      });
    }

    // Insert heuristics
    for (let i = 0; i < args.heuristics.length; i++) {
      const entry = args.heuristics[i];
      await ctx.db.insert("research", {
        projectId: args.projectId,
        category: "heuristic",
        title: entry.title,
        content: entry.content,
        tags: entry.tags ?? [],
        order: i,
      });
    }

    // Insert personas
    for (let i = 0; i < args.personas.length; i++) {
      const entry = args.personas[i];
      await ctx.db.insert("research", {
        projectId: args.projectId,
        category: "persona",
        title: entry.title,
        content: entry.content,
        tags: entry.tags ?? [],
        order: i,
      });
    }

    // Insert references
    for (let i = 0; i < args.references.length; i++) {
      const entry = args.references[i];
      await ctx.db.insert("research", {
        projectId: args.projectId,
        category: "reference",
        title: entry.title,
        content: entry.content,
        tags: entry.tags ?? [],
        order: i,
      });
    }

    // Record token usage (model required when usage is reported)
    if (args.usage) {
      await ctx.db.insert("generationUsage", {
        projectId: args.projectId,
        userId: project.userId,
        phase: "research",
        model: args.model,
        inputTokens: args.usage.inputTokens,
        outputTokens: args.usage.outputTokens,
        cost: calculateCost(args.model, args.usage.inputTokens, args.usage.outputTokens),
        createdAt: Date.now(),
      });
    }

    // Mark generation as complete
    const existingPhases = project.generationPhases ?? {
      structure: { status: "done" },
      tasks: { status: "done" },
      research: { status: "pending" },
    };
    await ctx.db.patch(args.projectId, {
      generationStatus: "complete",
      generationPhases: {
        ...existingPhases,
        research: { status: "done" },
      },
      generationCompletedAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});
