import { MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

type NotificationType =
  | "status_change"
  | "deliverable_complete"
  | null;

/**
 * Map activity action strings to notification types.
 * Returns null for actions that don't warrant in-app notifications
 * (e.g., comments handle their own notifications separately).
 */
function mapActionToNotificationType(action: string): NotificationType {
  const lower = action.toLowerCase();
  if (lower.includes("completed deliverable") || lower.includes("deliverable status")) {
    return "deliverable_complete";
  }
  if (
    lower.includes("status") ||
    lower.includes("completed task") ||
    lower.includes("priority")
  ) {
    return "status_change";
  }
  return null;
}

/**
 * Determine linkType based on whether we have a taskId.
 */
function getLinkType(taskId?: Id<"tasks">): "task" | "project" {
  return taskId ? "task" : "project";
}

/**
 * Collect project members who should receive notifications.
 * Excludes the actor and deduplicates by userId.
 */
async function collectRecipientUserIds(
  ctx: MutationCtx,
  projectId: Id<"projects">,
  actorUserId: string
): Promise<string[]> {
  const project = await ctx.db.get(projectId);
  if (!project) return [];

  const members = await ctx.db
    .query("projectMembers")
    .withIndex("by_projectId", (q) => q.eq("projectId", projectId))
    .filter((q) => q.eq(q.field("status"), "accepted"))
    .collect();

  const recipientIds = new Set<string>();

  // Include project owner (if not the actor)
  if (project.userId && project.userId !== actorUserId) {
    recipientIds.add(project.userId);
  }

  // Include accepted members (skip actor)
  for (const member of members) {
    if (member.userId && member.userId !== actorUserId) {
      recipientIds.add(member.userId);
    }
  }

  return Array.from(recipientIds);
}

/**
 * Create in-app notifications for activity events.
 *
 * Called from createActivity() to notify project members of significant
 * actions like status changes, task completion, and deliverable updates.
 *
 * Comments create their own notifications directly in comments.ts,
 * so comment-related activity actions are skipped here.
 */
export async function createNotificationsForActivity(
  ctx: MutationCtx,
  params: {
    projectId: Id<"projects">;
    actorUserId: string;
    actorName: string;
    action: string;
    details: string;
    taskId?: Id<"tasks">;
  }
): Promise<void> {
  const notificationType = mapActionToNotificationType(params.action);
  if (!notificationType) return;

  const recipientIds = await collectRecipientUserIds(
    ctx,
    params.projectId,
    params.actorUserId
  );

  if (recipientIds.length === 0) return;

  const linkType = getLinkType(params.taskId);
  const linkId = params.taskId
    ? String(params.taskId)
    : String(params.projectId);

  const title = `${params.actorName} ${params.action}`;
  const body =
    params.details.length > 100
      ? params.details.slice(0, 100) + "..."
      : params.details;

  const now = Date.now();

  for (const recipientUserId of recipientIds) {
    await ctx.db.insert("notifications", {
      userId: recipientUserId,
      projectId: params.projectId,
      type: notificationType,
      title,
      body,
      linkType,
      linkId,
      isRead: false,
      createdAt: now,
    });
  }
}

/**
 * Collect project member userIds for comment notifications.
 * Exported for use in comments.ts to avoid duplicating the member query logic.
 */
export { collectRecipientUserIds };
