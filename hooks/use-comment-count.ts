"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { CommentParentType } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

/**
 * Returns the number of comments for a given parent entity.
 *
 * Uses the same `getByParent` query as the full comment list so Convex
 * deduplicates the subscription when both are active. The count stays
 * up-to-date in real time.
 *
 * @param parentId   The ID of the task, deliverable, or project.
 * @param parentType The type of parent ("task" | "deliverable").
 * @param projectId  The project ID (required for auth checks).
 * @returns          The comment count, or `undefined` while loading.
 */
export function useCommentCount(
  parentId: string | undefined,
  parentType: CommentParentType,
  projectId?: string
): number | undefined {
  const comments = useQuery(
    api.comments.getByParent,
    parentId && projectId
      ? { parentId, projectId: projectId as Id<"projects"> }
      : "skip"
  );

  // While the query is still loading, return undefined so callers can
  // distinguish "loading" from "0 comments".
  if (comments === undefined) return undefined;

  return comments.length;
}
