import { Id } from "@/convex/_generated/dataModel";

// ---------------------------------------------------------------------------
// Enum / union types — match the Convex schema exactly
// ---------------------------------------------------------------------------

/** Task status values. Matches `tasks.status` in the Convex schema. */
export type TaskStatus =
  | "backlog"
  | "todo"
  | "in_progress"
  | "in_review"
  | "done"
  | "cancelled";

/** Task priority values. Matches `tasks.priority` in the Convex schema. */
export type TaskPriority = "urgent" | "high" | "medium" | "low" | "none";

/** View modes available in the app shell. */
export type ViewMode = "list" | "board" | "timeline";

/** Research entry categories. Matches `research.category` in the Convex schema. */
export type ResearchCategory =
  | "competitor"
  | "heuristic"
  | "persona"
  | "reference"
  | "note";

/** Deliverable status values. Matches `deliverables.status` in the Convex schema. */
export type DeliverableStatus =
  | "not_started"
  | "in_progress"
  | "in_review"
  | "complete";

/** Project member roles. Matches `projectMembers.role` in the Convex schema. */
export type MemberRole = "owner" | "collaborator" | "viewer";

/** Invite status for project members. Matches `projectMembers.status`. */
export type InviteStatus = "pending" | "accepted" | "declined";

/** Project status. Matches `projects.status` in the Convex schema. */
export type ProjectStatus = "active" | "completed" | "archived";

/** AI generation status. Matches `projects.generationStatus`. */
export type GenerationStatus =
  | "idle"
  | "generating_structure"
  | "generating_tasks"
  | "generating_research"
  | "complete"
  | "error"
  | "cancelled";

/** AI model options for sprint plan generation (internal — not exposed in UI). */
export type AIModel =
  | "claude-sonnet-4"
  | "claude-haiku"
  | "gpt-4o"
  | "gpt-4o-mini";

/** User-facing quality tier for AI generation. */
export type QualityTier = "standard" | "premium";

/** Subscription plan levels. */
export type SubscriptionPlan = "free" | "pro" | "team";

export interface QualityTierConfig {
  value: QualityTier;
  label: string;
  description: string;
  badge: string;
}

export const QUALITY_TIERS: QualityTierConfig[] = [
  {
    value: "standard",
    label: "Standard",
    description: "Fast generation, good quality",
    badge: "Claude Haiku",
  },
  {
    value: "premium",
    label: "Premium",
    description: "Best quality, detailed output",
    badge: "Claude Sonnet 4",
  },
];

/** Wave generation tracking for the tasks phase. */
export interface GenerationPhaseTasks {
  status: string;
  error?: string;
  totalPhases?: number;
  completedPhases?: number;
  currentPhaseName?: string;
  currentPhaseIndex?: number;
  totalTasksGenerated?: number;
  totalDeliverablesGenerated?: number;
}

/** Per-phase generation status tracking. */
export interface GenerationPhases {
  structure: { status: string; error?: string };
  tasks: GenerationPhaseTasks;
  research: { status: string; error?: string };
}

/** Notification types. Matches `notifications.type` in the Convex schema. */
export type NotificationType =
  | "mention"
  | "comment"
  | "status_change"
  | "deliverable_complete"
  | "invite";

/** Link target types for notifications. Matches `notifications.linkType`. */
export type NotificationLinkType =
  | "task"
  | "deliverable"
  | "project"
  | "invite";

/** Comment parent types. Matches `comments.parentType` in the Convex schema. */
export type CommentParentType = "task" | "deliverable";

// ---------------------------------------------------------------------------
// Document interfaces — mirror the Convex table shapes for frontend use
// ---------------------------------------------------------------------------

export interface Project {
  _id: Id<"projects">;
  _creationTime: number;
  name: string;
  description: string;
  slug: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  userId: string;
  createdAt: number;
  updatedAt: number;
  // AI generation fields (optional for backward compat)
  aiModel?: AIModel;
  qualityTier?: QualityTier;
  generationStatus?: GenerationStatus;
  generationError?: string;
  generationPhases?: GenerationPhases;
  generationCompletedAt?: number;
  projectType?: string;
  focusAreas?: string[];
  targetAudience?: string;
  knownCompetitors?: string;
  includeResearch?: boolean;
  sprintDuration?: number;
}

export interface Phase {
  _id: Id<"phases">;
  _creationTime: number;
  projectId: Id<"projects">;
  name: string;
  description: string;
  order: number;
  color: string;
  startDay: number;
  endDay: number;
}

export interface Task {
  _id: Id<"tasks">;
  _creationTime: number;
  projectId: Id<"projects">;
  phaseId: Id<"phases">;
  identifier: string;
  title: string;
  description: string;
  deliverable: string;
  priority: TaskPriority;
  status: TaskStatus;
  day: number;
  estimatedHours: number;
  actualHours?: number;
  tools: string[];
  notes: string;
  order: number;
  dueDate?: string;
  completedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Deliverable {
  _id: Id<"deliverables">;
  _creationTime: number;
  projectId: Id<"projects">;
  taskId?: Id<"tasks">;
  phaseId: Id<"phases">;
  name: string;
  format: string;
  status: DeliverableStatus;
  fileUrl?: string;
  assigneeId?: string;
  dayDue: number;
  order: number;
}

export interface Research {
  _id: Id<"research">;
  _creationTime: number;
  projectId: Id<"projects">;
  category: ResearchCategory;
  title: string;
  content: string;
  score?: number;
  tags: string[];
  order: number;
  notes?: string;
}

export interface DailySchedule {
  _id: Id<"dailySchedule">;
  _creationTime: number;
  projectId: Id<"projects">;
  day: number;
  date: string;
  phase: string;
  morningBlock: string;
  afternoonBlock: string;
  deliverables: string;
  totalHours: number;
}

export interface Activity {
  _id: Id<"activity">;
  _creationTime: number;
  projectId: Id<"projects">;
  taskId?: Id<"tasks">;
  action: string;
  details: string;
  userId: string;
  userName: string;
  userAvatarUrl?: string;
  createdAt: number;
}

export interface ProjectMember {
  _id: Id<"projectMembers">;
  _creationTime: number;
  projectId: Id<"projects">;
  userId?: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: MemberRole;
  invitedBy: string;
  inviterName: string;
  inviteToken: string;
  invitedAt: number;
  acceptedAt?: number;
  status: InviteStatus;
}

export interface Comment {
  _id: Id<"comments">;
  _creationTime: number;
  projectId: Id<"projects">;
  parentType: CommentParentType;
  parentId: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl?: string;
  body: string;
  mentions: string[];
  isEdited: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Notification {
  _id: Id<"notifications">;
  _creationTime: number;
  userId: string;
  projectId: Id<"projects">;
  type: NotificationType;
  title: string;
  body: string;
  linkType: NotificationLinkType;
  linkId: string;
  isRead: boolean;
  createdAt: number;
  projectSlug?: string | null;
}

/** Shape returned by the `users.getCurrentUser` query. */
export interface User {
  id: string;
  name?: string;
  email?: string;
  pictureUrl?: string;
}

// ---------------------------------------------------------------------------
// Config helpers — used for rendering status/priority badges, filters, etc.
// ---------------------------------------------------------------------------

export interface StatusConfig {
  value: TaskStatus;
  label: string;
  color: string; // Tailwind class
}

export interface PriorityConfig {
  value: TaskPriority;
  label: string;
  color: string; // Tailwind class
}

export const TASK_STATUSES: StatusConfig[] = [
  { value: "backlog", label: "Backlog", color: "text-muted-foreground" },
  { value: "todo", label: "Todo", color: "text-blue-500" },
  { value: "in_progress", label: "In Progress", color: "text-yellow-500" },
  { value: "in_review", label: "In Review", color: "text-purple-500" },
  { value: "done", label: "Done", color: "text-emerald-500" },
  { value: "cancelled", label: "Cancelled", color: "text-muted-foreground/50" },
];

export const TASK_PRIORITIES: PriorityConfig[] = [
  { value: "urgent", label: "Urgent", color: "text-red-500" },
  { value: "high", label: "High", color: "text-orange-500" },
  { value: "medium", label: "Medium", color: "text-yellow-500" },
  { value: "low", label: "Low", color: "text-blue-400" },
  { value: "none", label: "None", color: "text-muted-foreground" },
];

export interface DeliverableStatusConfig {
  value: DeliverableStatus;
  label: string;
  color: string;
}

export const DELIVERABLE_STATUSES: DeliverableStatusConfig[] = [
  { value: "not_started", label: "Not Started", color: "text-muted-foreground" },
  { value: "in_progress", label: "In Progress", color: "text-yellow-500" },
  { value: "in_review", label: "In Review", color: "text-purple-500" },
  { value: "complete", label: "Complete", color: "text-emerald-500" },
];

/**
 * Ordered list of task statuses used for cycling through statuses with the
 * "s" keyboard shortcut. "cancelled" is intentionally excluded from the cycle.
 */
export const STATUS_CYCLE_ORDER: TaskStatus[] = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
];
