"use client";

import { useMemo } from "react";
import type { MemberRole, Project, ProjectMember } from "@/lib/types";

interface UsePermissionsParams {
  /** The current project (or null/undefined if not yet loaded). */
  project: Project | null | undefined;
  /** Members list for the project (or undefined if not yet loaded). */
  members: ProjectMember[] | undefined;
  /** The current user's ID (from useCurrentUser). */
  currentUserId: string | undefined;
}

interface UsePermissionsReturn {
  /** The current user's effective role. `null` if not a member. */
  role: MemberRole | null;
  /** True if the user can edit tasks, deliverables, etc. (owner or collaborator). */
  canEdit: boolean;
  /** True if the user can post comments (owner or collaborator). */
  canComment: boolean;
  /** True if the user can invite/remove members (owner only). */
  canManageMembers: boolean;
  /** True if the user can delete the project (owner only). */
  canDelete: boolean;
  /** True if the user can change project settings (owner only). */
  canChangeSettings: boolean;
  /** Convenience flag: current user is the project owner. */
  isOwner: boolean;
  /** Convenience flag: current user is a collaborator. */
  isCollaborator: boolean;
  /** Convenience flag: current user is a viewer. */
  isViewer: boolean;
}

/**
 * Derives role-based permissions for the current user in a project context.
 *
 * The project owner is determined by matching `project.userId` against
 * `currentUserId`. For other users, the role is looked up from the
 * `projectMembers` list (only accepted members are considered).
 *
 * This hook does **not** fetch its own data — it receives the project,
 * members, and current user ID as params so it stays composable and
 * avoids redundant queries.
 */
export function usePermissions({
  project,
  members,
  currentUserId,
}: UsePermissionsParams): UsePermissionsReturn {
  return useMemo(() => {
    // When data is not yet available, return a safe "no permissions" default.
    if (!project || !currentUserId) {
      return {
        role: null,
        canEdit: false,
        canComment: false,
        canManageMembers: false,
        canDelete: false,
        canChangeSettings: false,
        isOwner: false,
        isCollaborator: false,
        isViewer: false,
      };
    }

    // The project creator is always treated as the owner, regardless of
    // whether they appear in the projectMembers table.
    if (project.userId === currentUserId) {
      return {
        role: "owner" as MemberRole,
        canEdit: true,
        canComment: true,
        canManageMembers: true,
        canDelete: true,
        canChangeSettings: true,
        isOwner: true,
        isCollaborator: false,
        isViewer: false,
      };
    }

    // Look for an accepted membership record.
    const membership = members?.find(
      (m) => m.userId === currentUserId && m.status === "accepted"
    );

    if (!membership) {
      return {
        role: null,
        canEdit: false,
        canComment: false,
        canManageMembers: false,
        canDelete: false,
        canChangeSettings: false,
        isOwner: false,
        isCollaborator: false,
        isViewer: false,
      };
    }

    const role = membership.role;

    return {
      role,
      canEdit: role === "owner" || role === "collaborator",
      canComment: role === "owner" || role === "collaborator",
      canManageMembers: role === "owner",
      canDelete: role === "owner",
      canChangeSettings: role === "owner",
      isOwner: role === "owner",
      isCollaborator: role === "collaborator",
      isViewer: role === "viewer",
    };
  }, [project, members, currentUserId]);
}
