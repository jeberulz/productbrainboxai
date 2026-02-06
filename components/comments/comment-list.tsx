"use client";

import { useCallback, useEffect, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Comment01Icon } from "@hugeicons/core-free-icons";
import { useCurrentUser } from "@/hooks/use-current-user";
import { extractMentionIds } from "@/lib/comment-utils";
import { CommentItem } from "./comment-item";
import { CommentInput } from "./comment-input";
import { Skeleton } from "@/components/ui/skeleton";
import type { CommentParentType, ProjectMember } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface CommentListProps {
  projectId: string;
  parentId: string;
  parentType: CommentParentType;
  /** Whether the current user is allowed to post comments. */
  canComment: boolean;
}

export function CommentList({
  projectId,
  parentId,
  parentType,
  canComment,
}: CommentListProps) {
  const { user } = useCurrentUser();

  // Fetch comments sorted chronologically (oldest first)
  const comments = useQuery(api.comments.getByParent, {
    parentId,
    projectId: projectId as Id<"projects">,
  });

  // Fetch project members for @mention autocomplete
  const members = useQuery(api.projectMembers.getByProject, {
    projectId: projectId as Id<"projects">,
  });

  const updateComment = useMutation(api.comments.update);
  const removeComment = useMutation(api.comments.remove);

  // Ref for the scroll container so we can auto-scroll to the bottom
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef<number>(0);

  // Auto-scroll to bottom when new comments arrive
  useEffect(() => {
    if (!comments) return;

    const count = comments.length;
    // Only auto-scroll when a new comment is added (not on initial load)
    if (count > prevCountRef.current && prevCountRef.current > 0) {
      requestAnimationFrame(() => {
        const el = scrollRef.current;
        if (el) {
          el.scrollTop = el.scrollHeight;
        }
      });
    }
    prevCountRef.current = count;
  }, [comments]);

  // On first load, scroll to bottom
  useEffect(() => {
    if (comments && comments.length > 0) {
      requestAnimationFrame(() => {
        const el = scrollRef.current;
        if (el) {
          el.scrollTop = el.scrollHeight;
        }
      });
    }
    // Only run once when comments first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comments !== undefined]);

  // -------------------------------------------------------------------------
  // Edit handler
  // -------------------------------------------------------------------------
  const handleEdit = useCallback(
    async (commentId: string, body: string) => {
      try {
        const mentionIds = extractMentionIds(body);
        await updateComment({
          id: commentId as Id<"comments">,
          body,
          mentions: mentionIds,
        });
      } catch {
        toast.error("Failed to update comment.");
      }
    },
    [updateComment]
  );

  // -------------------------------------------------------------------------
  // Delete handler
  // -------------------------------------------------------------------------
  const handleDelete = useCallback(
    async (commentId: string) => {
      try {
        await removeComment({ id: commentId as Id<"comments"> });
        toast.success("Comment deleted.");
      } catch {
        toast.error("Failed to delete comment.");
      }
    },
    [removeComment]
  );

  // -------------------------------------------------------------------------
  // Loading state — skeleton
  // -------------------------------------------------------------------------
  if (comments === undefined) {
    return (
      <div className="flex flex-col gap-4 p-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-24 rounded" />
              <Skeleton className="h-3 w-full rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Empty state
  // -------------------------------------------------------------------------
  if (comments.length === 0 && !canComment) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
          <HugeiconsIcon
            icon={Comment01Icon}
            strokeWidth={1.5}
            className="size-5 text-muted-foreground"
          />
        </div>
        <p className="text-xs text-muted-foreground">No comments yet</p>
      </div>
    );
  }

  const acceptedMembers: ProjectMember[] = (members ?? []).filter(
    (m): m is ProjectMember => m.status === "accepted"
  );

  return (
    <div className="flex h-full flex-col">
      {/* Comments scroll area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-2">
        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <HugeiconsIcon
                icon={Comment01Icon}
                strokeWidth={1.5}
                className="size-5 text-muted-foreground"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              No comments yet. Start the conversation.
            </p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border/50">
            {comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                currentUserId={user?.id}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Input at the bottom */}
      {canComment && (
        <div className="shrink-0 border-t border-border px-3 py-3">
          <CommentInput
            projectId={projectId}
            parentId={parentId}
            parentType={parentType}
            members={acceptedMembers}
          />
        </div>
      )}
    </div>
  );
}
