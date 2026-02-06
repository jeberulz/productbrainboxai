"use client";

import { useMemo } from "react";
import { TaskRow } from "@/components/tasks/task-row";
import { TaskGroupHeader } from "@/components/tasks/task-group-header";
import type { Task, Phase, TaskStatus, TaskPriority } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface TaskListProps {
  tasks: Task[];
  phases: Phase[];
  selectedIndex: number;
  onSelectTask: (task: Task, index: number) => void;
  onStatusChange: (taskId: Id<"tasks">, status: TaskStatus) => void;
  onPriorityChange: (taskId: Id<"tasks">, priority: TaskPriority) => void;
  canEdit: boolean;
}

interface TaskGroup {
  phase: Phase | null;
  tasks: Task[];
}

export function TaskList({
  tasks,
  phases,
  selectedIndex,
  onSelectTask,
  onStatusChange,
  onPriorityChange,
  canEdit,
}: TaskListProps) {
  // Build a map of phase ID -> Phase for quick lookup
  const phaseMap = useMemo(() => {
    const map = new Map<string, Phase>();
    for (const phase of phases) {
      map.set(phase._id, phase);
    }
    return map;
  }, [phases]);

  // Group tasks by phase, maintaining phase order
  const groups = useMemo(() => {
    const grouped = new Map<string, Task[]>();
    const unassigned: Task[] = [];

    for (const task of tasks) {
      const phaseIdStr = task.phaseId as string;
      if (phaseIdStr && phaseMap.has(phaseIdStr)) {
        const existing = grouped.get(phaseIdStr) ?? [];
        existing.push(task);
        grouped.set(phaseIdStr, existing);
      } else {
        unassigned.push(task);
      }
    }

    // Build ordered groups based on phase order
    const result: TaskGroup[] = [];

    // Sort phases by their order
    const sortedPhases = [...phases].sort((a, b) => a.order - b.order);

    for (const phase of sortedPhases) {
      const phaseTasks = grouped.get(phase._id);
      if (phaseTasks && phaseTasks.length > 0) {
        // Sort tasks by order within each phase
        phaseTasks.sort((a, b) => a.order - b.order);
        result.push({ phase, tasks: phaseTasks });
      }
    }

    // Add unassigned group at the end if there are any
    if (unassigned.length > 0) {
      unassigned.sort((a, b) => a.order - b.order);
      result.push({ phase: null, tasks: unassigned });
    }

    return result;
  }, [tasks, phases, phaseMap]);

  // Build a flat index mapping: flatIndex -> { task, group }
  // This is used to map the selectedIndex to the correct task
  let flatIndex = 0;

  return (
    <div className="flex flex-col" role="table" aria-label="Task list">
      {groups.map((group) => {
        const unassignedPhase: Phase = {
          _id: "unassigned" as Id<"phases">,
          _creationTime: 0,
          projectId: "" as Id<"projects">,
          name: "Unassigned",
          description: "Tasks without a phase",
          order: 999,
          color: "#6b7280",
          startDay: 0,
          endDay: 0,
        };

        const displayPhase = group.phase ?? unassignedPhase;

        return (
          <div key={displayPhase._id} role="rowgroup">
            <TaskGroupHeader
              phase={displayPhase}
              taskCount={group.tasks.length}
            />
            {group.tasks.map((task) => {
              const currentFlatIndex = flatIndex;
              flatIndex++;
              return (
                <TaskRow
                  key={task._id}
                  task={task}
                  phase={group.phase ?? undefined}
                  isSelected={currentFlatIndex === selectedIndex}
                  onClick={() => onSelectTask(task, currentFlatIndex)}
                  onStatusChange={(status) => onStatusChange(task._id, status)}
                  onPriorityChange={(priority) =>
                    onPriorityChange(task._id, priority)
                  }
                  canEdit={canEdit}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
