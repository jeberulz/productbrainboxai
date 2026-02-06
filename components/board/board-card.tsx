"use client";

import { cn } from "@/lib/utils";
import { PriorityIcon } from "@/components/shared/priority-icon";
import { PhaseTag } from "@/components/shared/phase-tag";
import type { Task, Phase } from "@/lib/types";

interface BoardCardProps {
  task: Task;
  phase?: Phase;
  onClick: () => void;
  canEdit: boolean;
}

export function BoardCard({ task, phase, onClick, canEdit }: BoardCardProps) {
  function handleDragStart(e: React.DragEvent<HTMLDivElement>) {
    e.dataTransfer.setData("text/plain", task._id);
    e.dataTransfer.effectAllowed = "move";
  }

  return (
    <div
      role="button"
      tabIndex={0}
      draggable={canEdit}
      onDragStart={handleDragStart}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "group flex cursor-pointer flex-col gap-2 rounded-lg border border-border bg-card p-3",
        "transition-all duration-100",
        "hover:bg-accent/50 hover:shadow-sm",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        canEdit && "active:cursor-grabbing"
      )}
    >
      {/* Task identifier */}
      <span className="text-[11px] font-medium text-muted-foreground">
        {task.identifier}
      </span>

      {/* Title — 2 lines max */}
      <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
        {task.title}
      </p>

      {/* Bottom row: priority + phase tag */}
      <div className="flex items-center gap-2 pt-0.5">
        {task.priority !== "none" && (
          <PriorityIcon priority={task.priority} className="size-3.5" />
        )}
        {phase && <PhaseTag name={phase.name} color={phase.color} />}
      </div>
    </div>
  );
}

export type { BoardCardProps };
