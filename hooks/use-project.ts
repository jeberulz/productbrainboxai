"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Project, Phase, ProjectMember } from "@/lib/types";

interface UseProjectReturn {
  /** The project document. `undefined` while loading, `null` if not found. */
  project: Project | null | undefined;
  /** Phases for this project, sorted by order. `undefined` while loading. */
  phases: Phase[] | undefined;
  /** Members (and pending invites) for this project. `undefined` while loading. */
  members: ProjectMember[] | undefined;
  /** True while any of the underlying queries are still loading. */
  isLoading: boolean;
}

/**
 * Loads the project, its phases, and its members from Convex based on the
 * project slug.
 *
 * Phases and members queries are skipped until the project itself resolves
 * (they depend on `project._id`).
 */
export function useProject(projectSlug: string): UseProjectReturn {
  const project = useQuery(
    api.projects.getBySlug,
    projectSlug ? { slug: projectSlug } : "skip"
  ) as Project | null | undefined;

  const phases = useQuery(
    api.phases.getByProject,
    project?._id ? { projectId: project._id } : "skip"
  ) as Phase[] | undefined;

  const members = useQuery(
    api.projectMembers.getByProject,
    project?._id ? { projectId: project._id } : "skip"
  ) as ProjectMember[] | undefined;

  // All three queries contribute to the loading state.
  // `undefined` means the query is still in flight (or skipped).
  const projectLoading = project === undefined;
  const phasesLoading = project !== null && project !== undefined && phases === undefined;
  const membersLoading = project !== null && project !== undefined && members === undefined;

  return {
    project,
    phases,
    members,
    isLoading: projectLoading || phasesLoading || membersLoading,
  };
}
