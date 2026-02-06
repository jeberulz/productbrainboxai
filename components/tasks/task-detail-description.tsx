"use client";

import { useState, useRef, useCallback, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface TaskDetailDescriptionProps {
  description: string;
  canEdit: boolean;
  onSave: (description: string) => void;
}

export function TaskDetailDescription({
  description,
  canEdit,
  onSave,
}: TaskDetailDescriptionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDescription, setEditedDescription] = useState(description);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const startEditing = useCallback(() => {
    if (!canEdit) return;
    setEditedDescription(description);
    setIsEditing(true);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }, [canEdit, description]);

  const handleSave = useCallback(() => {
    setIsEditing(false);
    const trimmed = editedDescription.trim();
    if (trimmed !== description) {
      onSave(trimmed);
    }
  }, [editedDescription, description, onSave]);

  const handleCancel = useCallback(() => {
    setEditedDescription(description);
    setIsEditing(false);
  }, [description]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      // Cmd/Ctrl+Enter to save
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSave();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        handleCancel();
      }
    },
    [handleSave, handleCancel]
  );

  return (
    <div className="flex flex-col gap-2 border-b border-border px-4 py-3">
      <span className="text-xs font-medium text-muted-foreground">
        Description
      </span>

      {isEditing ? (
        <div className="flex flex-col gap-2">
          <Textarea
            ref={textareaRef}
            value={editedDescription}
            onChange={(e) => setEditedDescription(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a description..."
            className="min-h-24 text-xs"
          />
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleSave}>
              Save
            </Button>
            <Button size="sm" variant="ghost" onClick={handleCancel}>
              Cancel
            </Button>
            <span className="text-[10px] text-muted-foreground">
              Cmd+Enter to save
            </span>
          </div>
        </div>
      ) : (
        <div
          className={
            canEdit
              ? "cursor-text rounded-sm px-1 py-1 text-xs text-foreground transition-colors hover:bg-muted/30"
              : "px-1 py-1 text-xs text-foreground"
          }
          onClick={startEditing}
        >
          {description ? (
            <p className="whitespace-pre-wrap">{description}</p>
          ) : (
            <p className="text-muted-foreground/60">
              {canEdit ? "Click to add a description..." : "No description"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
