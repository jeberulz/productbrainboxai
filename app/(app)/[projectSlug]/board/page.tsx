"use client";

import { useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { BoardView } from "@/components/board/board-view";
import { TaskDetailPanel } from "@/components/tasks/task-detail-panel";
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, KanbanIcon } from "@hugeicons/core-free-icons";
import type { Task, TaskStatus } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

export default function BoardPage() {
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

  // Mutations
  const updateStatus = useMutation(api.tasks.updateStatus);

  // UI state
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  // Handlers
  const handleCardClick = useCallback((task: Task) => {
    setSelectedTask(task);
    setDetailOpen(true);
  }, []);

  const handleStatusChange = useCallback(
    async (taskId: Id<"tasks">, status: TaskStatus) => {
      try {
        await updateStatus({ id: taskId, status });
      } catch {
        toast.error("Failed to update task status");
      }
    },
    [updateStatus]
  );

  // Loading state
  const isLoading = projectLoading || tasks === undefined;

  if (isLoading) {
    return <PageSkeleton variant="board" />;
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
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Board
          </h1>
          <p className="text-xs text-muted-foreground">
            {tasks.length} task{tasks.length !== 1 ? "s" : ""} across{" "}
            {new Set(tasks.map((t) => t.status)).size} statuses
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canEdit && (
            <Button
              size="sm"
              className="gap-1.5"
              onClick={() => setCreateOpen(true)}
            >
              <HugeiconsIcon
                icon={Add01Icon}
                strokeWidth={2}
                className="size-3.5"
              />
              <span>New Task</span>
            </Button>
          )}
        </div>
      </div>

      {/* Board content */}
      {tasks.length === 0 ? (
        <div className="flex-1">
          <EmptyState
            icon={KanbanIcon}
            title="No tasks yet"
            description="Create your first task to see it on the board."
            action={
              canEdit
                ? {
                    label: "Create Task",
                    onClick: () => setCreateOpen(true),
                  }
                : undefined
            }
          />
        </div>
      ) : (
        <div className="flex-1 overflow-hidden px-4 pt-4">
          <BoardView
            tasks={tasks}
            phases={phases}
            canEdit={canEdit}
            onCardClick={handleCardClick}
            onStatusChange={handleStatusChange}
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

      {/* Create task dialog */}
      <CreateTaskDialog
        projectId={project._id}
        phases={phases}
        existingTaskCount={tasks?.length ?? 0}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </div>
  );
}
