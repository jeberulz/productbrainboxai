"use client";

import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PencilEdit01Icon, Delete01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { UserAvatar } from "@/components/shared/user-avatar";
import { parseMentions, formatRelativeTime } from "@/lib/comment-utils";
import { cn } from "@/lib/utils";
import type { Comment } from "@/lib/types";

interface CommentItemProps {
  comment: Comment;
  /** ID of the currently authenticated user. */
  currentUserId?: string;
  /** Called when the user saves an edit. */
  onEdit: (commentId: string, body: string) => void;
  /** Called when the user confirms a delete. */
  onDelete: (commentId: string) => void;
}

export function CommentItem({
  comment,
  currentUserId,
  onEdit,
  onDelete,
}: CommentItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);
  const editRef = useRef<HTMLTextAreaElement>(null);

  const isOwner = currentUserId === comment.authorId;

  // -------------------------------------------------------------------------
  // Edit handlers
  // -------------------------------------------------------------------------
  const startEdit = useCallback(() => {
    setEditBody(comment.body);
    setIsEditing(true);
    requestAnimationFrame(() => {
      editRef.current?.focus();
      // Put cursor at the end
      if (editRef.current) {
        editRef.current.selectionStart = editRef.current.value.length;
        editRef.current.selectionEnd = editRef.current.value.length;
      }
    });
  }, [comment.body]);

  const cancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditBody(comment.body);
  }, [comment.body]);

  const saveEdit = useCallback(() => {
    const trimmed = editBody.trim();
    if (!trimmed || trimmed === comment.body) {
      cancelEdit();
      return;
    }
    onEdit(comment._id, trimmed);
    setIsEditing(false);
  }, [editBody, comment.body, comment._id, onEdit, cancelEdit]);

  const handleEditKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        saveEdit();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        cancelEdit();
      }
    },
    [saveEdit, cancelEdit]
  );

  // -------------------------------------------------------------------------
  // Render the comment body with styled @mentions
  // -------------------------------------------------------------------------
  const segments = parseMentions(comment.body);

  return (
    <div className="group flex gap-3 px-1 py-2">
      {/* Avatar */}
      <div className="shrink-0 pt-0.5">
        <UserAvatar
          name={comment.authorName}
          imageUrl={comment.authorAvatarUrl}
          size="sm"
        />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        {/* Header: name + timestamp + actions */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground">
            {comment.authorName}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(comment.createdAt)}
          </span>
          {comment.isEdited && (
            <span className="text-xs text-muted-foreground/70">(edited)</span>
          )}

          {/* Hover actions — only for the author */}
          {isOwner && !isEditing && (
            <div className="ml-auto flex items-center gap-0.5 hover-reveal">
              <button
                type="button"
                onClick={startEdit}
                className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground status-transition hover:bg-accent hover:text-foreground"
                aria-label="Edit comment"
              >
                <HugeiconsIcon
                  icon={PencilEdit01Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
              </button>
              <button
                type="button"
                onClick={() => onDelete(comment._id)}
                className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground status-transition hover:bg-destructive/10 hover:text-destructive"
                aria-label="Delete comment"
              >
                <HugeiconsIcon
                  icon={Delete01Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
              </button>
            </div>
          )}
        </div>

        {/* Body or edit mode */}
        {isEditing ? (
          <div className="mt-1.5">
            <textarea
              ref={editRef}
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              onKeyDown={handleEditKeyDown}
              rows={2}
              className="w-full resize-none rounded-md border border-border bg-background px-2.5 py-2 text-xs text-foreground outline-none transition-colors focus:border-ring"
            />
            <div className="mt-1.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={saveEdit}
                disabled={!editBody.trim() || editBody.trim() === comment.body}
                className="inline-flex h-6 items-center gap-1 rounded-md bg-primary px-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <HugeiconsIcon
                  icon={Tick02Icon}
                  strokeWidth={2}
                  className="size-3"
                />
                Save
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex h-6 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  strokeWidth={2}
                  className="size-3"
                />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-0.5 text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap break-words">
            {segments.map((segment, i) =>
              segment.type === "mention" ? (
                <span
                  key={i}
                  className={cn(
                    "inline-flex items-center rounded-sm bg-primary/15 px-1 py-0.5 text-xs font-medium text-primary",
                    "cursor-default"
                  )}
                >
                  @{segment.content}
                </span>
              ) : (
                <span key={i}>{segment.content}</span>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
