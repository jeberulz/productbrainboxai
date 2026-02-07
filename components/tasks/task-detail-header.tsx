"use client";

import { useState, useRef, useCallback, type KeyboardEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete01Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { StatusSelect } from "@/components/shared/status-select";
import { PrioritySelect } from "@/components/shared/priority-select";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";

interface TaskDetailHeaderProps {
  task: Task;
  canEdit: boolean;
  onDelete?: () => void;
}

export function TaskDetailHeader({ task, canEdit, onDelete }: TaskDetailHeaderProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const updateTask = useMutation(api.tasks.update);
  const updateStatus = useMutation(api.tasks.updateStatus);
  const updatePriority = useMutation(api.tasks.updatePriority);

  const handleTitleClick = useCallback(() => {
    if (!canEdit) return;
    setEditedTitle(task.title);
    setIsEditingTitle(true);
    requestAnimationFrame(() => {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    });
  }, [canEdit, task.title]);

  const saveTitle = useCallback(async () => {
    setIsEditingTitle(false);
    const trimmed = editedTitle.trim();
    if (!trimmed || trimmed === task.title) {
      setEditedTitle(task.title);
      return;
    }
    try {
      await updateTask({ id: task._id, title: trimmed });
    } catch {
      toast.error("Failed to update title");
      setEditedTitle(task.title);
    }
  }, [editedTitle, task._id, task.title, updateTask]);

  const handleTitleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveTitle();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setEditedTitle(task.title);
        setIsEditingTitle(false);
      }
    },
    [saveTitle, task.title]
  );

  const handleStatusChange = useCallback(
    async (status: TaskStatus) => {
      try {
        await updateStatus({ id: task._id, status });
      } catch {
        toast.error("Failed to update status");
      }
    },
    [task._id, updateStatus]
  );

  const handlePriorityChange = useCallback(
    async (priority: TaskPriority) => {
      try {
        await updatePriority({ id: task._id, priority });
      } catch {
        toast.error("Failed to update priority");
      }
    },
    [task._id, updatePriority]
  );

  // Only pass valid priorities to PrioritySelect (it doesn't support "none")
  const showPrioritySelect =
    task.priority !== "none"
      ? (task.priority as "urgent" | "high" | "medium" | "low")
      : "medium";

  return (
    <div className="flex flex-col gap-3 border-b border-border p-4">
      {/* Identifier badge + delete */}
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="font-mono text-[11px]">
          {task.identifier}
        </Badge>
        {canEdit && onDelete && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-7 w-7 text-muted-foreground hover:text-destructive"
              >
                <HugeiconsIcon
                  icon={Delete01Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
                <span className="sr-only">Delete task</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete task</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete &ldquo;{task.title}&rdquo;?
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel size="sm">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  size="sm"
                  onClick={onDelete}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Editable title */}
      {isEditingTitle ? (
        <input
          ref={titleInputRef}
          type="text"
          value={editedTitle}
          onChange={(e) => setEditedTitle(e.target.value)}
          onBlur={saveTitle}
          onKeyDown={handleTitleKeyDown}
          className="w-full border-none bg-transparent px-0 text-base font-semibold text-foreground outline-none focus:ring-0"
        />
      ) : (
        <h2
          className="cursor-text text-base font-semibold text-foreground"
          onClick={handleTitleClick}
        >
          {task.title}
        </h2>
      )}

      {/* Inline status + priority */}
      <div className="flex items-center gap-1">
        <StatusSelect
          value={task.status === "cancelled" ? "backlog" : task.status}
          onChange={handleStatusChange}
          disabled={!canEdit}
        />
        <PrioritySelect
          value={showPrioritySelect}
          onChange={(p) => handlePriorityChange(p as TaskPriority)}
          disabled={!canEdit}
        />
      </div>
    </div>
  );
}
