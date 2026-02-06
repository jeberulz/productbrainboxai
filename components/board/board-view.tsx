"use client";

import { useMemo } from "react";
import { BoardColumn } from "@/components/board/board-column";
import type { Task, Phase, TaskStatus } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface BoardViewProps {
  tasks: Task[];
  phases: Phase[];
  canEdit: boolean;
  onCardClick: (task: Task) => void;
  onStatusChange: (taskId: Id<"tasks">, status: TaskStatus) => void;
}

/** The 5 visible board columns and their display labels. */
const BOARD_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "backlog", label: "Backlog" },
  { status: "todo", label: "Todo" },
  { status: "in_progress", label: "In Progress" },
  { status: "in_review", label: "In Review" },
  { status: "done", label: "Done" },
];

export function BoardView({
  tasks,
  phases,
  canEdit,
  onCardClick,
  onStatusChange,
}: BoardViewProps) {
  // Group tasks by status, sorted by their order within each group
  const tasksByStatus = useMemo(() => {
    const grouped = new Map<TaskStatus, Task[]>();

    // Initialize all columns so empty ones still render
    for (const col of BOARD_COLUMNS) {
      grouped.set(col.status, []);
    }

    for (const task of tasks) {
      const existing = grouped.get(task.status);
      if (existing) {
        existing.push(task);
      }
      // Tasks with statuses not in BOARD_COLUMNS (e.g. "cancelled") are omitted
    }

    // Sort each group by order
    for (const [, group] of grouped) {
      group.sort((a, b) => a.order - b.order);
    }

    return grouped;
  }, [tasks]);

  return (
    <div className="flex h-full gap-4 overflow-x-auto pb-4">
      {BOARD_COLUMNS.map((col) => (
        <BoardColumn
          key={col.status}
          status={col.status}
          label={col.label}
          tasks={tasksByStatus.get(col.status) ?? []}
          phases={phases}
          canEdit={canEdit}
          onCardClick={onCardClick}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
}

export type { BoardViewProps };
