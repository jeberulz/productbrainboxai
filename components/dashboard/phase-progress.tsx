"use client";

import { useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Phase, Task } from "@/lib/types";

interface PhaseProgressProps {
  phases: Phase[];
  tasks: Task[];
}

interface PhaseWithProgress {
  phase: Phase;
  total: number;
  completed: number;
  percent: number;
}

export function PhaseProgress({ phases, tasks }: PhaseProgressProps) {
  const phasesWithProgress = useMemo((): PhaseWithProgress[] => {
    const sorted = [...phases].sort((a, b) => a.order - b.order);

    return sorted.map((phase) => {
      const phaseTasks = tasks.filter(
        (t) => t.phaseId === phase._id
      );
      const total = phaseTasks.length;
      const completed = phaseTasks.filter(
        (t) => t.status === "done"
      ).length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

      return { phase, total, completed, percent };
    });
  }, [phases, tasks]);

  if (phasesWithProgress.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Phase Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No phases have been created yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Phase Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-5">
          {phasesWithProgress.map(({ phase, total, completed, percent }) => (
            <div key={phase._id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block size-2 rounded-full"
                    style={{ backgroundColor: phase.color }}
                  />
                  <span className="text-sm font-medium">{phase.name}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {completed}/{total}
                </span>
              </div>
              <Progress value={percent} className="h-1.5" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
