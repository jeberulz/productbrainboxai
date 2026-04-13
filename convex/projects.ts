import { query, mutation } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { checkAccess, extractUserId } from "./lib/permissions";
import {
  type QualityTier,
  type SubscriptionPlan,
  resolveModel,
  PLAN_LIMITS,
} from "./ai/types";
import { PLANS } from "./lib/plans";

// ---------------------------------------------------------------------------
// Helpers: billing period boundaries (calendar month)
// ---------------------------------------------------------------------------

function getMonthStart(ts: number): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

function getNextMonthStart(ts: number): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
}

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);

    // Get projects the user owns
    const ownedProjects = await ctx.db
      .query("projects")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    // Get projects the user is a member of (accepted)
    const memberships = await ctx.db
      .query("projectMembers")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "accepted"))
      .collect();

    const memberProjectIds = new Set(
      memberships.map((m) => m.projectId.toString())
    );

    // Fetch member projects that aren't already in owned list
    const memberProjects = [];
    for (const membership of memberships) {
      if (!ownedProjects.some((p) => p._id === membership.projectId)) {
        const project = await ctx.db.get(membership.projectId);
        if (project) memberProjects.push(project);
      }
    }

    return [...ownedProjects, ...memberProjects];
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (!project) return null;
    await checkAccess(ctx, project._id, identity.subject, "viewer");

    return project;
  },
});

export const getById = query({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const project = await ctx.db.get(args.id);
    if (!project) return null;
    await checkAccess(ctx, project._id, identity.subject, "viewer");

    return project;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    slug: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("archived"),
      v.literal("completed")
    ),
    startDate: v.string(),
    endDate: v.string(),
    // AI generation fields (optional)
    qualityTier: v.optional(v.string()),
    generatePlan: v.optional(v.boolean()),
    projectType: v.optional(v.string()),
    focusAreas: v.optional(v.array(v.string())),
    targetAudience: v.optional(v.string()),
    knownCompetitors: v.optional(v.string()),
    includeResearch: v.optional(v.boolean()),
    sprintDuration: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const now = Date.now();

    const { generatePlan, qualityTier: tierArg, ...projectFields } = args;
    const shouldGenerate = generatePlan === true;
    const qualityTier = (tierArg ?? "standard") as QualityTier;

    // --- Quota check and subscription (no reservation until project is inserted) ---
    let subscription: Doc<"subscriptions"> | null = null;
    if (shouldGenerate) {
      subscription = await ctx.db
        .query("subscriptions")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .first();

      if (!subscription) {
        const subId = await ctx.db.insert("subscriptions", {
          userId,
          plan: "free",
          generationsUsed: 0,
          generationsLimit: PLANS.free.generationsPerMonth,
          currentPeriodStart: getMonthStart(now),
          currentPeriodEnd: getNextMonthStart(now),
          createdAt: now,
          updatedAt: now,
        });
        subscription = (await ctx.db.get(subId))!;
      }

      // Auto-reset if billing period has expired
      if (now >= subscription.currentPeriodEnd) {
        await ctx.db.patch(subscription._id, {
          generationsUsed: 0,
          currentPeriodStart: getMonthStart(now),
          currentPeriodEnd: getNextMonthStart(now),
          updatedAt: now,
        });
        subscription = (await ctx.db.get(subscription._id))!;
      }

      // Validate tier is allowed by plan
      const planLimits = PLAN_LIMITS[subscription.plan as SubscriptionPlan];
      if (!planLimits.allowedTiers.includes(qualityTier)) {
        throw new Error(
          "Premium quality requires a Pro or Team plan."
        );
      }

      // Check generation quota (reserve only after successful insert)
      if (subscription.generationsUsed >= subscription.generationsLimit) {
        throw new Error(
          `QUOTA_EXCEEDED: You've used all ${subscription.generationsLimit} generations this month. Upgrade to Pro for more.`
        );
      }
    }

    // Resolve quality tier to internal model name
    const resolvedModel = shouldGenerate
      ? resolveModel(qualityTier)
      : undefined;

    // Ensure slug uniqueness — append numeric suffix if needed
    let slug = projectFields.slug;
    let suffix = 2;
    while (suffix <= 10) {
      const existing = await ctx.db
        .query("projects")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .first();
      if (!existing) break;
      slug = `${projectFields.slug}-${suffix}`;
      suffix++;
    }

    const id = await ctx.db.insert("projects", {
      ...projectFields,
      slug,
      qualityTier,
      aiModel: resolvedModel,
      userId,
      createdAt: now,
      updatedAt: now,
      ...(shouldGenerate
        ? {
            generationStatus: "generating_structure" as const,
            generationPhases: {
              structure: { status: "pending" },
              tasks: { status: "pending" },
              research: { status: "pending" },
            },
          }
        : {}),
    });

    // Reserve quota only after successful insert (avoids lost credits on insert failure)
    if (shouldGenerate && subscription) {
      await ctx.db.patch(subscription._id, {
        generationsUsed: subscription.generationsUsed + 1,
        updatedAt: now,
      });
    }

    // Schedule AI generation if requested
    if (shouldGenerate) {
      await ctx.scheduler.runAfter(
        0,
        internal.ai.orchestrator.startGeneration,
        { projectId: id }
      );
    }

    // Schedule project created email
    const creatorEmail = identity.email;
    const creatorName = identity.name ?? "";
    if (creatorEmail) {
      const tierLabels: Record<string, string> = {
        standard: "Standard (Claude Haiku)",
        premium: "Premium (Claude Sonnet 4)",
      };

      await ctx.scheduler.runAfter(
        0,
        internal.emails.sendProjectCreatedEmail,
        {
          toEmail: creatorEmail,
          toName: creatorName,
          projectName: args.name,
          projectDescription: args.description,
          projectType: args.projectType ?? null,
          focusAreas: args.focusAreas ?? [],
          sprintDuration: args.sprintDuration ?? 14,
          startDate: args.startDate,
          endDate: args.endDate,
          isAiGenerated: shouldGenerate,
          aiModelLabel: shouldGenerate
            ? (tierLabels[qualityTier] ?? qualityTier)
            : null,
          slug: args.slug,
        }
      );
    }

    return id;
  },
});

export const cancelGeneration = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.id, identity.subject, "owner");

    const project = await ctx.db.get(args.id);
    if (!project) throw new Error("Project not found");

    await ctx.db.patch(args.id, {
      generationStatus: "cancelled",
      updatedAt: Date.now(),
    });
    return args.id;
  },
});

export const retryGeneration = mutation({
  args: {
    id: v.id("projects"),
    forceFullRestart: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.id, identity.subject, "owner");

    const project = await ctx.db.get(args.id);
    if (!project) throw new Error("Project not found");

    const status = project.generationStatus;
    const canRetry =
      status === "error" ||
      status === "generating_structure" ||
      status === "generating_tasks" ||
      status === "generating_research";

    if (!canRetry) {
      throw new Error("Generation is not in a retryable state");
    }

    const genPhases = project.generationPhases;
    const structureStatus = genPhases?.structure?.status;
    const tasksStatus = genPhases?.tasks?.status;
    const researchStatus = genPhases?.research?.status;

    // Helper: reconstruct ProjectInput from stored project fields
    const buildProjectInput = () =>
      JSON.stringify({
        projectName: project.name,
        projectDescription: project.description,
        sprintDuration: project.sprintDuration ?? 14,
        projectType: project.projectType,
        focusAreas: project.focusAreas,
        targetAudience: project.targetAudience,
        knownCompetitors: project.knownCompetitors,
        includeResearch: project.includeResearch ?? true,
      });

    // Helper: delete all generated data (full wipe)
    const deleteAllGeneratedData = async () => {
      const phases = await ctx.db
        .query("phases")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const phase of phases) await ctx.db.delete(phase._id);

      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const task of tasks) await ctx.db.delete(task._id);

      const deliverables = await ctx.db
        .query("deliverables")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const deliverable of deliverables) await ctx.db.delete(deliverable._id);

      const schedules = await ctx.db
        .query("dailySchedule")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const schedule of schedules) await ctx.db.delete(schedule._id);

      const research = await ctx.db
        .query("research")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const item of research) await ctx.db.delete(item._id);

      // Also clean up usage records (will be re-created during regeneration)
      const usageRecords = await ctx.db
        .query("generationUsage")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const record of usageRecords) await ctx.db.delete(record._id);
    };

    // -------------------------------------------------------------------
    // Case 2: Tasks failed mid-wave — resume from failed phase
    // (structure is done, tasks errored or stuck, NOT a forced restart)
    // -------------------------------------------------------------------
    if (
      !args.forceFullRestart &&
      structureStatus === "done" &&
      (tasksStatus === "error" || tasksStatus === "in_progress")
    ) {
      // Determine which phase to resume from
      const tasksPhaseData = genPhases?.tasks as Record<string, unknown> | undefined;
      const failedPhaseIndex =
        typeof tasksPhaseData?.currentPhaseIndex === "number"
          ? tasksPhaseData.currentPhaseIndex
          : 0;

      // Fetch phases sorted by order
      const dbPhases = await ctx.db
        .query("phases")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      dbPhases.sort((a, b) => a.order - b.order);
      const phaseIds = dbPhases.map((p) => p._id);

      // Delete tasks + deliverables from failed phase onward
      for (let i = failedPhaseIndex; i < dbPhases.length; i++) {
        const phaseTasks = await ctx.db
          .query("tasks")
          .withIndex("by_phaseId", (q) => q.eq("phaseId", dbPhases[i]._id))
          .collect();
        for (const task of phaseTasks) await ctx.db.delete(task._id);

        const phaseDeliverables = await ctx.db
          .query("deliverables")
          .withIndex("by_phaseId", (q) => q.eq("phaseId", dbPhases[i]._id))
          .collect();
        for (const d of phaseDeliverables) await ctx.db.delete(d._id);
      }

      // Delete research (will be regenerated after tasks complete)
      const research = await ctx.db
        .query("research")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const item of research) await ctx.db.delete(item._id);

      // Count remaining tasks + deliverables (from completed phases)
      const remainingTasks = await ctx.db
        .query("tasks")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      const remainingDeliverables = await ctx.db
        .query("deliverables")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();

      // Get identifier prefix from existing tasks, or derive from project name
      let identifierPrefix = "XX";
      if (remainingTasks.length > 0) {
        const parts = remainingTasks[0].identifier.split("-");
        if (parts.length >= 2) identifierPrefix = parts[0];
      } else {
        identifierPrefix = project.name
          .split(/\s+/)
          .filter((w) => w.length > 0)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
          .slice(0, 2) || "XX";
      }

      const projectInput = buildProjectInput();
      const model = project.aiModel ?? "claude-sonnet-4";

      await ctx.db.patch(args.id, {
        generationStatus: "generating_tasks",
        generationError: undefined,
        generationPhases: {
          structure: { status: "done" },
          tasks: {
            status: "in_progress",
            totalPhases: phaseIds.length,
            completedPhases: failedPhaseIndex,
            totalTasksGenerated: remainingTasks.length,
            totalDeliverablesGenerated: remainingDeliverables.length,
          },
          research: { status: "pending" },
        },
        updatedAt: Date.now(),
      });

      await ctx.scheduler.runAfter(
        0,
        internal.ai.generateTasks.generatePhaseTasksBatch,
        {
          projectId: args.id,
          phaseIds,
          phaseIndex: failedPhaseIndex,
          identifierPrefix,
          taskCounter: remainingTasks.length,
          deliverableCounter: remainingDeliverables.length,
          projectInput,
          model,
        }
      );

      return args.id;
    }

    // -------------------------------------------------------------------
    // Case 3: Research failed — keep structure + tasks, retry research only
    // -------------------------------------------------------------------
    if (
      !args.forceFullRestart &&
      structureStatus === "done" &&
      tasksStatus === "done" &&
      (researchStatus === "error" || researchStatus === "in_progress")
    ) {
      // Delete only research entries
      const research = await ctx.db
        .query("research")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const item of research) await ctx.db.delete(item._id);

      // Clean up research usage record (will be re-created)
      const researchUsage = await ctx.db
        .query("generationUsage")
        .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
        .collect();
      for (const record of researchUsage) {
        if (record.phase === "research") await ctx.db.delete(record._id);
      }

      const projectInput = buildProjectInput();
      const model = project.aiModel ?? "claude-sonnet-4";

      await ctx.db.patch(args.id, {
        generationStatus: "generating_research",
        generationError: undefined,
        generationPhases: {
          structure: { status: "done" },
          tasks: genPhases?.tasks ?? { status: "done" },
          research: { status: "in_progress" },
        },
        updatedAt: Date.now(),
      });

      await ctx.scheduler.runAfter(
        0,
        internal.ai.generateResearch.generate,
        {
          projectId: args.id,
          projectInput,
          model,
        }
      );

      return args.id;
    }

    // -------------------------------------------------------------------
    // Case 1 (default): Full restart — delete everything, start from scratch
    // (forceFullRestart === true, structure failed, or any other scenario)
    // -------------------------------------------------------------------
    await deleteAllGeneratedData();

    await ctx.db.patch(args.id, {
      generationStatus: "generating_structure",
      generationError: undefined,
      generationPhases: {
        structure: { status: "pending" },
        tasks: { status: "pending" },
        research: { status: "pending" },
      },
      updatedAt: Date.now(),
    });

    await ctx.scheduler.runAfter(0, internal.ai.orchestrator.startGeneration, {
      projectId: args.id,
    });

    return args.id;
  },
});

export const update = mutation({
  args: {
    id: v.id("projects"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    slug: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("archived"),
        v.literal("completed")
      )
    ),
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.id, identity.subject, "owner");

    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Project not found");

    // Build update object with only provided fields
    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        updates[key] = value;
      }
    }

    await ctx.db.patch(id, updates);
    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.id, identity.subject, "owner");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Project not found");

    // Delete all related phases
    const phases = await ctx.db
      .query("phases")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const phase of phases) {
      await ctx.db.delete(phase._id);
    }

    // Delete all related tasks
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const task of tasks) {
      await ctx.db.delete(task._id);
    }

    // Delete all related deliverables
    const deliverables = await ctx.db
      .query("deliverables")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const deliverable of deliverables) {
      await ctx.db.delete(deliverable._id);
    }

    // Delete all related research
    const research = await ctx.db
      .query("research")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const item of research) {
      await ctx.db.delete(item._id);
    }

    // Delete all related daily schedules
    const schedules = await ctx.db
      .query("dailySchedule")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const schedule of schedules) {
      await ctx.db.delete(schedule._id);
    }

    // Delete all related activity entries
    const activities = await ctx.db
      .query("activity")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const activity of activities) {
      await ctx.db.delete(activity._id);
    }

    // Delete all related project members
    const members = await ctx.db
      .query("projectMembers")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const member of members) {
      await ctx.db.delete(member._id);
    }

    // Delete all related comments
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const comment of comments) {
      await ctx.db.delete(comment._id);
    }

    // Delete all related generation usage records
    const usageRecords = await ctx.db
      .query("generationUsage")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();
    for (const record of usageRecords) {
      await ctx.db.delete(record._id);
    }

    // Delete the project itself
    await ctx.db.delete(args.id);
    return args.id;
  },
});
