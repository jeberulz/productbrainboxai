"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Phase, Task, TaskStatus } from "@/lib/types";

const STATUS_DOT_COLOR: Record<TaskStatus, string> = {
  backlog: "bg-muted-foreground",
  todo: "bg-blue-500",
  in_progress: "bg-amber-500",
  in_review: "bg-purple-500",
  done: "bg-emerald-500",
  cancelled: "bg-muted-foreground/50",
};

interface TimelinePhaseBarProps {
  phase: Phase;
  tasks: Task[];
  totalDays: number;
  currentDay: number | null;
  onTaskClick: (task: Task) => void;
}

export function TimelinePhaseBar({
  phase,
  tasks,
  totalDays,
  currentDay,
  onTaskClick,
}: TimelinePhaseBarProps) {
  // Group tasks by day for this phase
  const tasksByDay = useMemo(() => {
    const map = new Map<number, Task[]>();
    for (const task of tasks) {
      const existing = map.get(task.day) ?? [];
      existing.push(task);
      map.set(task.day, existing);
    }
    return map;
  }, [tasks]);

  // Calculate bar width: phase spans from startDay to endDay
  const barWidthPercent = ((phase.endDay - phase.startDay + 1) / totalDays) * 100;
  const barLeftPercent = ((phase.startDay - 1) / totalDays) * 100;

  return (
    <div className="flex">
      {/* Phase label column */}
      <div className="flex w-[180px] shrink-0 items-center gap-2 border-b border-r border-border px-3 py-3">
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: phase.color }}
        />
        <span className="truncate text-xs font-medium text-foreground">
          {phase.name}
        </span>
      </div>

      {/* Day cells with phase bar and task dots */}
      <div className="relative flex flex-1">
        {/* Day grid cells (background) */}
        {Array.from({ length: totalDays }, (_, i) => {
          const day = i + 1;
          const isToday = day === currentDay;
          return (
            <div
              key={day}
              className={cn(
                "min-w-[64px] flex-1 border-b border-r border-border",
                isToday && "bg-primary/5"
              )}
            />
          );
        })}

        {/* Today marker line */}
        {currentDay !== null && currentDay >= 1 && currentDay <= totalDays && (
          <div
            className="pointer-events-none absolute top-0 z-10 h-full w-px border-l-2 border-primary"
            style={{
              left: `${((currentDay - 0.5) / totalDays) * 100}%`,
            }}
          />
        )}

        {/* Phase bar overlay */}
        <div
          className="absolute top-1.5 z-1 flex h-[calc(100%-12px)] items-center overflow-hidden rounded-md"
          style={{
            left: `${barLeftPercent}%`,
            width: `${barWidthPercent}%`,
            backgroundColor: phase.color,
            opacity: 0.2,
          }}
        />

        {/* Phase bar border (visible) */}
        <div
          className="absolute top-1.5 z-2 flex h-[calc(100%-12px)] items-center overflow-hidden rounded-md border"
          style={{
            left: `${barLeftPercent}%`,
            width: `${barWidthPercent}%`,
            borderColor: phase.color,
          }}
        >
          {/* Phase name inside bar when wide enough */}
          {phase.endDay - phase.startDay >= 1 && (
            <span
              className="truncate px-2 text-[10px] font-medium"
              style={{ color: phase.color }}
            >
              {phase.name}
            </span>
          )}
        </div>

        {/* Task dots */}
        {Array.from({ length: totalDays }, (_, i) => {
          const day = i + 1;
          const dayTasks = tasksByDay.get(day);
          if (!dayTasks || dayTasks.length === 0) return null;

          return (
            <div
              key={`tasks-${day}`}
              className="absolute z-3 flex items-center gap-0.5"
              style={{
                left: `${((day - 0.5) / totalDays) * 100}%`,
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
            >
              {dayTasks.map((task) => (
                <Tooltip key={task._id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "size-2.5 shrink-0 cursor-pointer rounded-full transition-transform hover:scale-150",
                        STATUS_DOT_COLOR[task.status]
                      )}
                      onClick={() => onTaskClick(task)}
                    />
                  </TooltipTrigger>
                  <TooltipContent side="top" sideOffset={4}>
                    <p className="font-medium">
                      {task.identifier}: {task.title}
                    </p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type { TimelinePhaseBarProps };
