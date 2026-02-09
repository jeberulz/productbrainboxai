"use client";

import { useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { TimelineView } from "@/components/timeline/timeline-view";
import { TaskDetailPanel } from "@/components/tasks/task-detail-panel";
import { HugeiconsIcon } from "@hugeicons/react";
import { TimelineIcon } from "@hugeicons/core-free-icons";
import { differenceInCalendarDays, parseISO } from "date-fns";
import type { Task } from "@/lib/types";

export default function TimelinePage() {
  const params = useParams<{ projectSlug: string }>();
  const projectSlug = params.projectSlug;

  // Data hooks
  const {
    project,
    phases,
    members,
    isLoading: projectLoading,
  } = useProject(projectSlug);
  const { user } = useCurrentUser();
  const { canEdit } = usePermissions({
    project,
    members,
    currentUserId: user?.id,
  });

  // Tasks query — skip until we have a project
  const tasks = useQuery(
    api.tasks.getByProject,
    project?._id ? { projectId: project._id } : "skip"
  ) as Task[] | undefined;

  // UI state
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Handlers
  const handleTaskClick = useCallback((task: Task) => {
    setSelectedTask(task);
    setDetailOpen(true);
  }, []);

  // Loading state
  const isLoading = projectLoading || tasks === undefined;

  if (isLoading) {
    return <PageSkeleton variant="list" />;
  }

  if (!project || !phases) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-muted-foreground">Project not found</p>
      </div>
    );
  }

  return (
    <div className="-m-6 flex h-[calc(100vh-(--spacing(14)))] flex-col">
      {/* Page header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-muted/50">
            <HugeiconsIcon
              icon={TimelineIcon}
              strokeWidth={1.5}
              className="size-4 text-muted-foreground"
            />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Timeline
            </h1>
            <p className="text-xs text-muted-foreground">
              {project.sprintDuration
                ? `${project.sprintDuration}-Day`
                : `${differenceInCalendarDays(parseISO(project.endDate), parseISO(project.startDate))}-Day`}{" "}
              Sprint Overview
            </p>
          </div>
        </div>

        {/* Status legend */}
        <div className="hidden items-center gap-3 md:flex">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">Backlog</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-blue-500" />
            <span className="text-[10px] text-muted-foreground">Todo</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-500" />
            <span className="text-[10px] text-muted-foreground">In Progress</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-purple-500" />
            <span className="text-[10px] text-muted-foreground">In Review</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] text-muted-foreground">Done</span>
          </div>
        </div>
      </div>

      {/* Timeline content */}
      {phases.length === 0 ? (
        <div className="flex-1">
          <EmptyState
            icon={TimelineIcon}
            title="No timeline data yet"
            description="Add phases to your project to see the timeline visualization."
          />
        </div>
      ) : (
        <div className="flex-1 overflow-hidden">
          <TimelineView
            phases={phases}
            tasks={tasks ?? []}
            totalDays={project.sprintDuration ?? differenceInCalendarDays(parseISO(project.endDate), parseISO(project.startDate))}
            onTaskClick={handleTaskClick}
          />
        </div>
      )}

      {/* Task detail slide-over panel */}
      <TaskDetailPanel
        task={selectedTask}
        phases={phases}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        canEdit={canEdit}
      />
    </div>
  );
}
