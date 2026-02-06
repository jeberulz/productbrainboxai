"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { BoardCard } from "@/components/board/board-card";
import type { Task, Phase, TaskStatus } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface BoardColumnProps {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  phases: Phase[];
  canEdit: boolean;
  onCardClick: (task: Task) => void;
  onStatusChange: (taskId: Id<"tasks">, status: TaskStatus) => void;
}

/** Maps a task status to the colored border shown at the top of the column. */
const STATUS_BORDER_COLORS: Record<TaskStatus, string> = {
  backlog: "border-t-muted-foreground/40",
  todo: "border-t-blue-500",
  in_progress: "border-t-amber-500",
  in_review: "border-t-purple-500",
  done: "border-t-emerald-500",
  cancelled: "border-t-muted-foreground/20",
};

/** Badge colors that match each status, used for the count badge. */
const STATUS_BADGE_COLORS: Record<TaskStatus, string> = {
  backlog: "bg-muted text-muted-foreground",
  todo: "bg-blue-500/10 text-blue-500 dark:bg-blue-400/15 dark:text-blue-400",
  in_progress:
    "bg-amber-500/10 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400",
  in_review:
    "bg-purple-500/10 text-purple-600 dark:bg-purple-400/15 dark:text-purple-400",
  done: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400",
  cancelled: "bg-muted text-muted-foreground/50",
};

export function BoardColumn({
  status,
  label,
  tasks,
  phases,
  canEdit,
  onCardClick,
  onStatusChange,
}: BoardColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  // Build a quick lookup map: phaseId -> Phase
  const phaseMap = new Map(phases.map((p) => [p._id as string, p]));

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (!isDragOver) {
        setIsDragOver(true);
      }
    },
    [isDragOver]
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      // Only reset when leaving the column itself, not a child
      if (e.currentTarget.contains(e.relatedTarget as Node)) return;
      setIsDragOver(false);
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);

      const taskId = e.dataTransfer.getData("text/plain");
      if (taskId) {
        onStatusChange(taskId as Id<"tasks">, status);
      }
    },
    [onStatusChange, status]
  );

  const handleAddTask = useCallback(() => {
    // Placeholder — will be wired up in a future phase
  }, []);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex w-72 shrink-0 flex-col rounded-lg border-t-2 bg-muted/30",
        STATUS_BORDER_COLORS[status],
        isDragOver && "ring-2 ring-primary/40 bg-primary/5"
      )}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 px-3 py-3">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <Badge
          variant="secondary"
          className={cn(
            "h-5 min-w-[20px] justify-center rounded-full px-1.5 text-[10px] font-semibold",
            STATUS_BADGE_COLORS[status]
          )}
        >
          {tasks.length}
        </Badge>
      </div>

      {/* Scrollable card list */}
      <ScrollArea className="flex-1 px-2 pb-2">
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <BoardCard
              key={task._id}
              task={task}
              phase={phaseMap.get(task.phaseId as string)}
              onClick={() => onCardClick(task)}
              canEdit={canEdit}
            />
          ))}
        </div>
      </ScrollArea>

      {/* Add task button at the bottom */}
      {canEdit && (
        <div className="p-2 pt-0">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-1.5 text-muted-foreground hover:text-foreground"
            onClick={handleAddTask}
          >
            <HugeiconsIcon
              icon={Add01Icon}
              strokeWidth={2}
              className="size-3.5"
            />
            <span className="text-xs">Add task</span>
          </Button>
        </div>
      )}
    </div>
  );
}

export type { BoardColumnProps };
