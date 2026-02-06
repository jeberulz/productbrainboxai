"use client";

import { useState, useRef, useCallback, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { PriorityIcon } from "@/components/shared/priority-icon";
import { PhaseTag } from "@/components/shared/phase-tag";
import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import type { Task, Phase, TaskStatus, TaskPriority } from "@/lib/types";

interface TaskRowProps {
  task: Task;
  phase?: Phase;
  isSelected: boolean;
  onClick: () => void;
  onStatusChange: (status: TaskStatus) => void;
  onPriorityChange?: (priority: TaskPriority) => void;
  canEdit: boolean;
}

const STATUS_CYCLE: TaskStatus[] = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
];

const statusDotClasses: Record<TaskStatus, string> = {
  backlog: "border-muted-foreground/40",
  todo: "border-blue-500 dark:border-blue-400",
  in_progress: "border-amber-500 dark:border-amber-400 bg-amber-500/20",
  in_review: "border-purple-500 dark:border-purple-400 bg-purple-500/20",
  done: "border-emerald-500 dark:border-emerald-400 bg-emerald-500",
  cancelled: "border-muted-foreground/30 bg-muted-foreground/20",
};

export function TaskRow({
  task,
  phase,
  isSelected,
  onClick,
  onStatusChange,
  onPriorityChange,
  canEdit,
}: TaskRowProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const handleStatusClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!canEdit) return;
      const currentIndex = STATUS_CYCLE.indexOf(task.status);
      const nextIndex = (currentIndex + 1) % STATUS_CYCLE.length;
      onStatusChange(STATUS_CYCLE[nextIndex]);
    },
    [canEdit, task.status, onStatusChange]
  );

  const handleTitleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!canEdit) {
        onClick();
        return;
      }
      setEditedTitle(task.title);
      setIsEditingTitle(true);
      // Focus the input after React renders
      requestAnimationFrame(() => {
        titleInputRef.current?.focus();
        titleInputRef.current?.select();
      });
    },
    [canEdit, onClick, task.title]
  );

  const handleTitleBlur = useCallback(() => {
    setIsEditingTitle(false);
    // Title saving is handled by the parent through the detail panel;
    // inline edit here just provides a quick preview.
    // Actual save would go through the update mutation.
  }, []);

  const handleTitleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        setIsEditingTitle(false);
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setEditedTitle(task.title);
        setIsEditingTitle(false);
      }
    },
    [task.title]
  );

  const showPriority = task.priority !== "none";

  return (
    <div
      className={cn(
        "group flex h-9 cursor-pointer items-center border-b border-border px-4 transition-colors duration-100",
        isSelected
          ? "bg-accent/50"
          : "hover:bg-muted/30"
      )}
      onClick={onClick}
      role="row"
      tabIndex={0}
      aria-selected={isSelected}
    >
      {/* Status checkbox */}
      <div className="w-8 shrink-0">
        <button
          type="button"
          className={cn(
            "flex size-4 items-center justify-center rounded-sm border status-transition",
            statusDotClasses[task.status]
          )}
          onClick={handleStatusClick}
          aria-label={`Status: ${task.status}. Click to cycle.`}
          disabled={!canEdit}
        >
          {task.status === "done" && (
            <svg
              className="size-2.5 text-emerald-50"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2.5 6L5 8.5L9.5 3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Identifier */}
      <div className="w-16 shrink-0">
        <span className="text-[11px] font-mono text-muted-foreground">
          {task.identifier}
        </span>
      </div>

      {/* Priority */}
      <div className="w-8 shrink-0 flex items-center justify-center">
        {showPriority ? (
          <PriorityIcon
            priority={task.priority as "urgent" | "high" | "medium" | "low"}
            className="size-3.5"
          />
        ) : (
          <span className="size-3.5" />
        )}
      </div>

      {/* Title */}
      <div className="min-w-0 flex-1 px-2">
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            className="h-6 w-full border-none bg-transparent px-0 text-xs font-medium text-foreground outline-none focus:ring-0"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span
            className={cn(
              "block truncate text-xs font-medium text-foreground",
              task.status === "done" && "line-through text-muted-foreground",
              task.status === "cancelled" &&
                "line-through text-muted-foreground/60"
            )}
            onDoubleClick={handleTitleClick}
          >
            {task.title}
          </span>
        )}
      </div>

      {/* Phase tag */}
      <div className="hidden w-28 shrink-0 md:flex md:items-center">
        {phase && <PhaseTag name={phase.name} color={phase.color} />}
      </div>

      {/* Estimated hours */}
      <div className="flex w-12 shrink-0 items-center justify-end gap-1">
        <HugeiconsIcon
          icon={Clock01Icon}
          strokeWidth={2}
          className="size-3 text-muted-foreground/60"
        />
        <span className="text-[11px] text-muted-foreground">
          {task.estimatedHours}h
        </span>
      </div>
    </div>
  );
}
