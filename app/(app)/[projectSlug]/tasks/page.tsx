"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { useTaskSelection } from "@/hooks/use-task-selection";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { TaskListHeader } from "@/components/tasks/task-list-header";
import { TaskList } from "@/components/tasks/task-list";
import {
  TaskFilters,
  type TaskFiltersState,
} from "@/components/tasks/task-filters";
import { TaskDetailPanel } from "@/components/tasks/task-detail-panel";
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, CheckListIcon } from "@hugeicons/core-free-icons";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";
import { STATUS_CYCLE_ORDER } from "@/lib/types";

export default function TasksPage() {
  const params = useParams<{ projectSlug: string }>();
  const projectSlug = params.projectSlug;

  // Data hooks
  const { project, phases, members, isLoading: projectLoading } =
    useProject(projectSlug);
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
  const updatePriority = useMutation(api.tasks.updatePriority);

  // UI state
  const [filters, setFilters] = useState<TaskFiltersState>({
    statuses: [],
    priorities: [],
    phaseId: null,
  });
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  // Listen for command palette task creation event
  useEffect(() => {
    const handleCreateTaskEvent = () => {
      if (canEdit && project) {
        setCreateOpen(true);
      }
    };

    window.addEventListener("command-palette:create-task", handleCreateTaskEvent);
    return () => {
      window.removeEventListener(
        "command-palette:create-task",
        handleCreateTaskEvent
      );
    };
  }, [canEdit, project]);

  // Task selection for keyboard navigation
  const {
    selectedIndex,
    setSelectedIndex,
    moveUp,
    moveDown,
    toggleSelection,
  } = useTaskSelection();

  // Filter tasks
  const filteredTasks = useMemo(() => {
    if (!tasks) return [];

    return tasks.filter((task) => {
      // Status filter
      if (
        filters.statuses.length > 0 &&
        !filters.statuses.includes(task.status)
      ) {
        return false;
      }

      // Priority filter
      if (
        filters.priorities.length > 0 &&
        !filters.priorities.includes(task.priority)
      ) {
        return false;
      }

      // Phase filter
      if (filters.phaseId && task.phaseId !== filters.phaseId) {
        return false;
      }

      return true;
    });
  }, [tasks, filters]);

  // Build flat task list for keyboard nav
  const flatTaskList = useMemo(() => {
    if (!filteredTasks || !phases) return [];

    const phaseMap = new Map(phases.map((p) => [p._id, p]));
    const groups = new Map<string, Task[]>();
    const unassigned: Task[] = [];

    for (const task of filteredTasks) {
      const phaseIdStr = task.phaseId as string;
      if (phaseIdStr && phaseMap.has(phaseIdStr as Id<"phases">)) {
        const existing = groups.get(phaseIdStr) ?? [];
        existing.push(task);
        groups.set(phaseIdStr, existing);
      } else {
        unassigned.push(task);
      }
    }

    const sortedPhases = [...phases].sort((a, b) => a.order - b.order);
    const flat: Task[] = [];

    for (const phase of sortedPhases) {
      const phaseTasks = groups.get(phase._id);
      if (phaseTasks && phaseTasks.length > 0) {
        phaseTasks.sort((a, b) => a.order - b.order);
        flat.push(...phaseTasks);
      }
    }

    if (unassigned.length > 0) {
      unassigned.sort((a, b) => a.order - b.order);
      flat.push(...unassigned);
    }

    return flat;
  }, [filteredTasks, phases]);

  // Handlers
  const handleSelectTask = useCallback(
    (task: Task, index: number) => {
      setSelectedIndex(index);
      setSelectedTask(task);
      setDetailOpen(true);
    },
    [setSelectedIndex]
  );

  const handleStatusChange = useCallback(
    async (taskId: Id<"tasks">, status: TaskStatus) => {
      try {
        await updateStatus({ id: taskId, status });
      } catch {
        toast.error("Failed to update status");
      }
    },
    [updateStatus]
  );

  const handlePriorityChange = useCallback(
    async (taskId: Id<"tasks">, priority: TaskPriority) => {
      try {
        await updatePriority({ id: taskId, priority });
      } catch {
        toast.error("Failed to update priority");
      }
    },
    [updatePriority]
  );

  const handleCycleStatus = useCallback(() => {
    const task = flatTaskList[selectedIndex];
    if (!task || !canEdit) return;
    const currentIndex = STATUS_CYCLE_ORDER.indexOf(task.status);
    const nextIndex = (currentIndex + 1) % STATUS_CYCLE_ORDER.length;
    handleStatusChange(task._id, STATUS_CYCLE_ORDER[nextIndex]);
  }, [flatTaskList, selectedIndex, canEdit, handleStatusChange]);

  const handleSetPriority = useCallback(
    (priority: TaskPriority) => {
      const task = flatTaskList[selectedIndex];
      if (!task || !canEdit) return;
      handlePriorityChange(task._id, priority);
    },
    [flatTaskList, selectedIndex, canEdit, handlePriorityChange]
  );

  const handleOpenSelected = useCallback(() => {
    const task = flatTaskList[selectedIndex];
    if (!task) return;
    setSelectedTask(task);
    setDetailOpen(true);
  }, [flatTaskList, selectedIndex]);

  const handleClosePanel = useCallback(() => {
    setDetailOpen(false);
  }, []);

  const handleTaskDeleted = useCallback(() => {
    setSelectedTask(null);
    setSelectedIndex(-1);
  }, [setSelectedIndex]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onNavigateDown: () => moveDown(Math.max(0, flatTaskList.length - 1)),
    onNavigateUp: moveUp,
    onOpen: handleOpenSelected,
    onClose: handleClosePanel,
    onToggleSelect: () => {
      const task = flatTaskList[selectedIndex];
      if (task) toggleSelection(task._id);
    },
    onSetPriority: handleSetPriority,
    onCycleStatus: handleCycleStatus,
    onCreateTask: () => setCreateOpen(true),
  });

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
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Tasks
          </h1>
          <p className="text-xs text-muted-foreground">
            {filteredTasks.length} task{filteredTasks.length !== 1 ? "s" : ""}
            {tasks && filteredTasks.length !== tasks.length && (
              <span> (filtered from {tasks.length})</span>
            )}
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

      {/* Filters bar */}
      <div className="border-b border-border px-4 py-2">
        <TaskFilters
          filters={filters}
          onFiltersChange={setFilters}
          phases={phases}
        />
      </div>

      {/* Column headers */}
      <TaskListHeader />

      {/* Task list */}
      {filteredTasks.length === 0 ? (
        <div className="flex-1">
          <EmptyState
            icon={CheckListIcon}
            title={
              tasks && tasks.length > 0
                ? "No tasks match filters"
                : "No tasks yet"
            }
            description={
              tasks && tasks.length > 0
                ? "Try adjusting your filters to see more tasks."
                : "Create your first task to get started with this project."
            }
            action={
              canEdit && (!tasks || tasks.length === 0)
                ? {
                    label: "Create Task",
                    onClick: () => setCreateOpen(true),
                  }
                : undefined
            }
          />
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <TaskList
            tasks={filteredTasks}
            phases={phases}
            selectedIndex={selectedIndex}
            onSelectTask={handleSelectTask}
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
            canEdit={canEdit}
          />
        </ScrollArea>
      )}

      {/* Task detail slide-over panel */}
      <TaskDetailPanel
        task={selectedTask}
        phases={phases}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        canEdit={canEdit}
        onTaskDeleted={handleTaskDeleted}
      />

      {/* Create task dialog */}
      {project && (
        <CreateTaskDialog
          projectId={project._id}
          phases={phases}
          existingTaskCount={tasks?.length ?? 0}
          open={createOpen}
          onOpenChange={setCreateOpen}
        />
      )}
    </div>
  );
}
