"use client";

import type { Phase } from "@/lib/types";

interface TaskGroupHeaderProps {
  phase: Phase;
  taskCount: number;
}

export function TaskGroupHeader({ phase, taskCount }: TaskGroupHeaderProps) {
  return (
    <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-sm">
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: phase.color }}
        aria-hidden="true"
      />
      <span className="text-xs font-medium text-foreground">{phase.name}</span>
      <span className="text-[11px] text-muted-foreground">{taskCount}</span>
    </div>
  );
}
