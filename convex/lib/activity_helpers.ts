import { MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";
import { internal } from "../_generated/api";
import { extractUserId } from "./permissions";

/**
 * Create an activity entry for user actions.
 *
 * This helper should be called from mutations to track significant user actions
 * like creating tasks, updating status, adding comments, etc.
 *
 * @param ctx - Mutation context
 * @param params - Activity details
 * @returns The created activity ID
 */
export async function createActivity(
  ctx: MutationCtx,
  params: {
    projectId: Id<"projects">;
    taskId?: Id<"tasks">;
    action: string;
    details: string;
  }
): Promise<Id<"activity"> | null> {
  try {
    // Get the authenticated user identity
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // If no identity (shouldn't happen in authenticated mutations), skip activity
      return null;
    }

    const userId = extractUserId(identity.subject);

    // Get user info from the users table
    const user = await (ctx.db as any)
      .query("users")
      .withIndex("by_id", (q: any) => q.eq("_id", userId))
      .first();

    const userName = user?.name || identity.name || "Unknown User";
    const userAvatarUrl = user?.image || identity.pictureUrl;

    const now = Date.now();

    // Insert activity entry
    const activityId = await ctx.db.insert("activity", {
      projectId: params.projectId,
      taskId: params.taskId,
      action: params.action,
      details: params.details,
      userId: userId,
      userName: userName,
      userAvatarUrl: userAvatarUrl,
      createdAt: now,
    });

    // Schedule email notifications to project members
    await ctx.scheduler.runAfter(
      0,
      internal.emailNotifications.notifyProjectMembersOfActivity,
      {
        projectId: params.projectId,
        actorUserId: userId,
        activity: {
          action: params.action,
          details: params.details,
          userName: userName,
          createdAt: now,
        },
      }
    );

    return activityId;
  } catch (error) {
    // Log error but don't fail the mutation
    console.error("Failed to create activity:", error);
    return null;
  }
}
