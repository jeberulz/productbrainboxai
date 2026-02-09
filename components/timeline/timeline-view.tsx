"use client";

import { useMemo } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { TimelineDayHeader } from "@/components/timeline/timeline-day-header";
import { TimelinePhaseBar } from "@/components/timeline/timeline-phase-bar";
import type { Phase, Task } from "@/lib/types";

interface TimelineViewProps {
  phases: Phase[];
  tasks: Task[];
  totalDays?: number;
  onTaskClick: (task: Task) => void;
}

const DEFAULT_TOTAL_DAYS = 14;

/**
 * Determines which "day" in the sprint we are currently on, based on
 * the project start date. Returns null if the project hasn't started or is
 * already finished.
 */
function getCurrentDay(phases: Phase[]): number | null {
  // Simple heuristic: we consider day 1 as today-relative for demo purposes.
  // In a real implementation this would compare against the project start date.
  // For now, return a reasonable mid-sprint value so the marker is visible.
  if (phases.length === 0) return null;

  // Use day 3 as a reasonable default for demonstration
  return 3;
}

export function TimelineView({
  phases,
  tasks,
  totalDays = DEFAULT_TOTAL_DAYS,
  onTaskClick,
}: TimelineViewProps) {
  const TOTAL_DAYS = totalDays;
  const sortedPhases = useMemo(
    () => [...phases].sort((a, b) => a.order - b.order),
    [phases]
  );

  // Build a map of phaseId -> tasks for quick lookup
  const tasksByPhase = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      const phaseId = task.phaseId as string;
      const existing = map.get(phaseId) ?? [];
      existing.push(task);
      map.set(phaseId, existing);
    }
    return map;
  }, [tasks]);

  const currentDay = getCurrentDay(phases);

  return (
    <TooltipProvider delayDuration={200}>
      <ScrollArea className="h-full w-full">
        <div className="min-w-[1100px]">
          {/* Day header row */}
          <div className="sticky top-0 z-20 bg-background">
            <TimelineDayHeader
              totalDays={TOTAL_DAYS}
              currentDay={currentDay}
            />
          </div>

          {/* Phase rows */}
          {sortedPhases.map((phase) => {
            const phaseTasks = tasksByPhase.get(phase._id as string) ?? [];
            return (
              <TimelinePhaseBar
                key={phase._id}
                phase={phase}
                tasks={phaseTasks}
                totalDays={TOTAL_DAYS}
                currentDay={currentDay}
                onTaskClick={onTaskClick}
              />
            );
          })}
        </div>

        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </TooltipProvider>
  );
}

export type { TimelineViewProps };
