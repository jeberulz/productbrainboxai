import { QueryCtx, MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export type Role = "owner" | "collaborator" | "viewer";

const roleHierarchy: Record<Role, number> = {
  viewer: 0,
  collaborator: 1,
  owner: 2,
};

/**
 * Extract the user ID from identity.subject.
 * Convex Auth stores subject as "userId|sessionId", we need just the userId.
 */
export function extractUserId(subject: string): string {
  return subject.includes("|") ? subject.split("|")[0] : subject;
}

/**
 * Check if a user has sufficient access to a project.
 *
 * First checks if the user is the project creator (always "owner").
 * Then checks the projectMembers table for an accepted membership.
 * Throws if the user has no access or insufficient role.
 *
 * Returns the effective role and (if from projectMembers) the membership ID.
 * 
 * @param subjectOrUserId - Can be identity.subject (with session) or plain userId
 */
export async function checkAccess(
  ctx: QueryCtx | MutationCtx,
  projectId: Id<"projects">,
  subjectOrUserId: string,
  minimumRole: Role
): Promise<{ role: Role; memberId?: Id<"projectMembers"> }> {
  // Extract userId from subject (handles both formats)
  const userId = extractUserId(subjectOrUserId);

  // First check if user is the project owner (creator)
  const project = await ctx.db.get(projectId);
  if (!project) throw new Error("Project not found");
  if (project.userId === userId) {
    return { role: "owner" };
  }

  // Then check projectMembers for an accepted membership
  const member = await ctx.db
    .query("projectMembers")
    .withIndex("by_projectId", (q) => q.eq("projectId", projectId))
    .filter((q) =>
      q.and(
        q.eq(q.field("userId"), userId),
        q.eq(q.field("status"), "accepted")
      )
    )
    .first();

  if (!member) throw new Error("Access denied");

  if (roleHierarchy[member.role] < roleHierarchy[minimumRole]) {
    throw new Error("Insufficient permissions");
  }

  return { role: member.role, memberId: member._id };
}
