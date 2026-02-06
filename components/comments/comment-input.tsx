"use client";

import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type ChangeEvent,
} from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { SentIcon } from "@hugeicons/core-free-icons";
import { useCurrentUser } from "@/hooks/use-current-user";
import { extractMentionIds } from "@/lib/comment-utils";
import { MentionDropdown } from "./mention-dropdown";
import type { CommentParentType, ProjectMember } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface CommentInputProps {
  projectId: string;
  parentId: string;
  parentType: CommentParentType;
  /** Accepted project members for @mention autocomplete. */
  members: ProjectMember[];
}

export function CommentInput({
  projectId,
  parentId,
  parentType,
  members,
}: CommentInputProps) {
  const { user } = useCurrentUser();
  const createComment = useMutation(api.comments.create);

  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mention dropdown state
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
  /** Character index where the current "@" trigger started. */
  const mentionStartRef = useRef<number | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // -------------------------------------------------------------------------
  // Auto-resize the textarea to fit content
  // -------------------------------------------------------------------------
  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, []);

  // -------------------------------------------------------------------------
  // Detect "@" trigger and manage the mention dropdown
  // -------------------------------------------------------------------------
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value;
      setBody(value);
      adjustHeight();

      const cursorPos = e.target.selectionStart;

      // Walk backwards from cursor to find an unmatched "@"
      let atIndex: number | null = null;
      for (let i = cursorPos - 1; i >= 0; i--) {
        const char = value[i];
        // If we hit whitespace or a newline before finding "@", there's no trigger
        if (char === " " || char === "\n") break;
        if (char === "@") {
          // Make sure the "@" is at the start of the input or preceded by whitespace
          if (i === 0 || value[i - 1] === " " || value[i - 1] === "\n") {
            atIndex = i;
          }
          break;
        }
      }

      if (atIndex !== null) {
        const query = value.slice(atIndex + 1, cursorPos);
        mentionStartRef.current = atIndex;
        setMentionQuery(query);
        setMentionOpen(true);

        // Position the dropdown above or below the "@" character
        const textarea = textareaRef.current;
        const wrapper = wrapperRef.current;
        if (textarea && wrapper) {
          // Use a simple heuristic: position at the bottom of the textarea
          const rect = textarea.getBoundingClientRect();
          const wrapperRect = wrapper.getBoundingClientRect();
          setMentionPosition({
            top: rect.bottom - wrapperRect.top + 4,
            left: 0,
          });
        }
      } else {
        setMentionOpen(false);
        mentionStartRef.current = null;
      }
    },
    [adjustHeight]
  );

  // -------------------------------------------------------------------------
  // Insert a selected mention into the body
  // -------------------------------------------------------------------------
  const handleMentionSelect = useCallback(
    (member: ProjectMember) => {
      const startIndex = mentionStartRef.current;
      if (startIndex === null) return;

      const textarea = textareaRef.current;
      const cursorPos = textarea?.selectionStart ?? body.length;

      const before = body.slice(0, startIndex);
      const after = body.slice(cursorPos);
      const mentionText = `@[${member.name}](${member.userId ?? member._id}) `;
      const newBody = before + mentionText + after;

      setBody(newBody);
      setMentionOpen(false);
      mentionStartRef.current = null;

      // Re-focus the textarea and place cursor after the inserted mention
      requestAnimationFrame(() => {
        if (textarea) {
          textarea.focus();
          const newCursor = before.length + mentionText.length;
          textarea.selectionStart = newCursor;
          textarea.selectionEnd = newCursor;
          adjustHeight();
        }
      });
    },
    [body, adjustHeight]
  );

  // -------------------------------------------------------------------------
  // Submit the comment
  // -------------------------------------------------------------------------
  const submit = useCallback(async () => {
    const trimmed = body.trim();
    if (!trimmed || isSubmitting || !user) return;

    setIsSubmitting(true);
    try {
      const mentionIds = extractMentionIds(trimmed);

      await createComment({
        projectId: projectId as Id<"projects">,
        parentId,
        parentType,
        authorId: user.id,
        authorName: user.name ?? "Anonymous",
        authorAvatarUrl: user.pictureUrl,
        body: trimmed,
        mentions: mentionIds,
      });

      setBody("");
      // Reset textarea height
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.style.height = "auto";
        }
      });
    } catch {
      toast.error("Failed to post comment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [body, isSubmitting, user, createComment, projectId, parentId, parentType]);

  // -------------------------------------------------------------------------
  // Keyboard handling: Enter to submit, Shift+Enter for newline
  // -------------------------------------------------------------------------
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      // Let the mention dropdown handle keyboard events when it's open
      if (mentionOpen) return;

      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submit();
      }
    },
    [mentionOpen, submit]
  );

  const canSubmit = body.trim().length > 0 && !isSubmitting;

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex items-end gap-2 rounded-md border border-border bg-background p-2 transition-colors focus-within:border-ring">
        <textarea
          ref={textareaRef}
          value={body}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Write a comment... Use @ to mention someone"
          disabled={isSubmitting}
          rows={1}
          className="min-h-[32px] max-h-[200px] flex-1 resize-none bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Send comment"
        >
          <HugeiconsIcon
            icon={SentIcon}
            strokeWidth={2}
            className="size-3.5"
          />
        </button>
      </div>

      {mentionOpen && (
        <MentionDropdown
          members={members}
          query={mentionQuery}
          position={mentionPosition}
          onSelect={handleMentionSelect}
          onClose={() => {
            setMentionOpen(false);
            mentionStartRef.current = null;
          }}
        />
      )}
    </div>
  );
}
