import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,
  // We need to extend the users table to index by email
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    // ...other fields from authTables.users
    pictureUrl: v.optional(v.string()), // Custom field we added
    welcomeEmailSent: v.optional(v.boolean()),
  })
    .index("by_email", ["email"]), // Use only one index for email

  projects: defineTable({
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
    userId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
    // AI generation fields (all optional for backward compatibility)
    aiModel: v.optional(v.string()),
    qualityTier: v.optional(v.string()), // "standard" | "premium"
    generationStatus: v.optional(v.string()),
    generationError: v.optional(v.string()),
    generationPhases: v.optional(
      v.object({
        structure: v.object({
          status: v.string(),
          error: v.optional(v.string()),
        }),
        tasks: v.object({
          status: v.string(),
          error: v.optional(v.string()),
          // Wave generation tracking fields
          totalPhases: v.optional(v.number()),
          completedPhases: v.optional(v.number()),
          currentPhaseName: v.optional(v.string()),
          currentPhaseIndex: v.optional(v.number()),
          totalTasksGenerated: v.optional(v.number()),
          totalDeliverablesGenerated: v.optional(v.number()),
        }),
        research: v.object({
          status: v.string(),
          error: v.optional(v.string()),
        }),
      })
    ),
    generationCompletedAt: v.optional(v.number()),
    // Project creation input (stored for regeneration)
    projectType: v.optional(v.string()),
    focusAreas: v.optional(v.array(v.string())),
    targetAudience: v.optional(v.string()),
    knownCompetitors: v.optional(v.string()),
    includeResearch: v.optional(v.boolean()),
    sprintDuration: v.optional(v.number()),
  })
    .index("by_slug", ["slug"])
    .index("by_userId", ["userId"]),

  phases: defineTable({
    projectId: v.id("projects"),
    name: v.string(),
    description: v.string(),
    order: v.number(),
    color: v.string(),
    startDay: v.number(),
    endDay: v.number(),
  }).index("by_projectId", ["projectId"]),

  tasks: defineTable({
    projectId: v.id("projects"),
    phaseId: v.id("phases"),
    identifier: v.string(),
    title: v.string(),
    description: v.string(),
    deliverable: v.string(),
    priority: v.union(
      v.literal("urgent"),
      v.literal("high"),
      v.literal("medium"),
      v.literal("low"),
      v.literal("none")
    ),
    status: v.union(
      v.literal("backlog"),
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("in_review"),
      v.literal("done"),
      v.literal("cancelled")
    ),
    day: v.number(),
    estimatedHours: v.number(),
    actualHours: v.optional(v.number()),
    tools: v.array(v.string()),
    notes: v.string(),
    order: v.number(),
    dueDate: v.optional(v.string()),
    completedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_projectId", ["projectId"])
    .index("by_phaseId", ["phaseId"])
    .index("by_status", ["status"])
    .index("by_projectId_status", ["projectId", "status"]),

  deliverables: defineTable({
    projectId: v.id("projects"),
    taskId: v.optional(v.id("tasks")),
    phaseId: v.id("phases"),
    name: v.string(),
    format: v.string(),
    status: v.union(
      v.literal("not_started"),
      v.literal("in_progress"),
      v.literal("in_review"),
      v.literal("complete")
    ),
    fileUrl: v.optional(v.string()),
    assigneeId: v.optional(v.string()),
    dayDue: v.number(),
    order: v.number(),
  })
    .index("by_projectId", ["projectId"])
    .index("by_phaseId", ["phaseId"])
    .index("by_taskId", ["taskId"]),

  research: defineTable({
    projectId: v.id("projects"),
    category: v.union(
      v.literal("competitor"),
      v.literal("heuristic"),
      v.literal("persona"),
      v.literal("reference"),
      v.literal("note")
    ),
    title: v.string(),
    content: v.string(),
    score: v.optional(v.number()),
    tags: v.array(v.string()),
    order: v.number(),
    notes: v.optional(v.string()),
  })
    .index("by_projectId", ["projectId"])
    .index("by_category", ["projectId", "category"]),

  dailySchedule: defineTable({
    projectId: v.id("projects"),
    day: v.number(),
    date: v.string(),
    phase: v.string(),
    morningBlock: v.string(),
    afternoonBlock: v.string(),
    deliverables: v.string(),
    totalHours: v.number(),
  }).index("by_projectId", ["projectId"]),

  activity: defineTable({
    projectId: v.id("projects"),
    taskId: v.optional(v.id("tasks")),
    action: v.string(),
    details: v.string(),
    userId: v.string(),
    userName: v.string(),
    userAvatarUrl: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_projectId", ["projectId"])
    .index("by_createdAt", ["projectId", "createdAt"]),

  projectMembers: defineTable({
    projectId: v.id("projects"),
    userId: v.optional(v.string()),
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    role: v.union(
      v.literal("owner"),
      v.literal("collaborator"),
      v.literal("viewer")
    ),
    invitedBy: v.string(),
    inviterName: v.optional(v.string()),
    inviteToken: v.string(),
    invitedAt: v.number(),
    acceptedAt: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("declined")
    ),
  })
    .index("by_projectId", ["projectId"])
    .index("by_userId", ["userId"])
    .index("by_inviteToken", ["inviteToken"])
    .index("by_email", ["email"])
    .index("by_projectId_userId", ["projectId", "userId"]),

  comments: defineTable({
    projectId: v.id("projects"),
    parentType: v.union(v.literal("task"), v.literal("deliverable")),
    parentId: v.string(),
    authorId: v.string(),
    authorName: v.string(),
    authorAvatarUrl: v.optional(v.string()),
    body: v.string(),
    mentions: v.array(v.string()),
    isEdited: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_parentId", ["parentId"])
    .index("by_projectId", ["projectId"]),

  emailPreferences: defineTable({
    userId: v.string(),
    projectId: v.optional(v.id("projects")),
    // Global preferences (when projectId is undefined)
    inviteEmails: v.boolean(),
    activityEmails: v.boolean(),
    // Granular notification preferences (optional for backward compat)
    weeklyDigestEmails: v.optional(v.boolean()),
    mentionEmails: v.optional(v.boolean()),
    commentEmails: v.optional(v.boolean()),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_projectId", ["userId", "projectId"]),

  notifications: defineTable({
    userId: v.string(),
    projectId: v.id("projects"),
    type: v.union(
      v.literal("mention"),
      v.literal("comment"),
      v.literal("status_change"),
      v.literal("deliverable_complete"),
      v.literal("invite")
    ),
    title: v.string(),
    body: v.string(),
    linkType: v.union(
      v.literal("task"),
      v.literal("deliverable"),
      v.literal("project"),
      v.literal("invite")
    ),
    linkId: v.string(),
    isRead: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_unread", ["userId", "isRead"]),

  subscriptions: defineTable({
    userId: v.string(),
    plan: v.union(
      v.literal("free"),
      v.literal("pro"),
      v.literal("team")
    ),
    generationsUsed: v.number(),
    generationsLimit: v.number(),
    currentPeriodStart: v.number(),
    currentPeriodEnd: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
    // Polar billing fields (populated after first checkout)
    polarCustomerId: v.optional(v.string()),
    polarSubscriptionId: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("trialing"),
        v.literal("past_due"),
        v.literal("canceled"),
        v.literal("incomplete")
      )
    ),
    cancelAtPeriodEnd: v.optional(v.boolean()),
  })
    .index("by_userId", ["userId"])
    .index("by_polarCustomerId", ["polarCustomerId"])
    .index("by_polarSubscriptionId", ["polarSubscriptionId"]),

  generationUsage: defineTable({
    projectId: v.id("projects"),
    userId: v.string(),
    phase: v.union(
      v.literal("structure"),
      v.literal("tasks"),
      v.literal("research")
    ),
    model: v.string(),
    inputTokens: v.number(),
    outputTokens: v.number(),
    cost: v.number(),
    createdAt: v.number(),
  })
    .index("by_projectId", ["projectId"])
    .index("by_userId", ["userId"])
    .index("by_userId_createdAt", ["userId", "createdAt"]),
});
