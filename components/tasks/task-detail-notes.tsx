"use client";

import { useState, useRef, useCallback, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface TaskDetailNotesProps {
  notes: string;
  canEdit: boolean;
  onSave: (notes: string) => void;
}

export function TaskDetailNotes({
  notes,
  canEdit,
  onSave,
}: TaskDetailNotesProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedNotes, setEditedNotes] = useState(notes);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const startEditing = useCallback(() => {
    if (!canEdit) return;
    setEditedNotes(notes);
    setIsEditing(true);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }, [canEdit, notes]);

  const handleSave = useCallback(() => {
    setIsEditing(false);
    const trimmed = editedNotes.trim();
    if (trimmed !== notes) {
      onSave(trimmed);
    }
  }, [editedNotes, notes, onSave]);

  const handleCancel = useCallback(() => {
    setEditedNotes(notes);
    setIsEditing(false);
  }, [notes]);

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
        Notes
      </span>

      {isEditing ? (
        <div className="flex flex-col gap-2">
          <Textarea
            ref={textareaRef}
            value={editedNotes}
            onChange={(e) => setEditedNotes(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add notes..."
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
          {notes ? (
            <p className="whitespace-pre-wrap">{notes}</p>
          ) : (
            <p className="text-muted-foreground/60">
              {canEdit ? "Click to add notes..." : "No notes"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
