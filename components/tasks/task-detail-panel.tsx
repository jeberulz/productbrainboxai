"use client";

import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TaskDetailHeader } from "@/components/tasks/task-detail-header";
import { TaskDetailFields } from "@/components/tasks/task-detail-fields";
import { TaskDetailNotes } from "@/components/tasks/task-detail-notes";
import { TaskDetailDescription } from "@/components/tasks/task-detail-description";
import { CommentList } from "@/components/comments/comment-list";
import type { Task, Phase } from "@/lib/types";

interface TaskDetailPanelProps {
  task: Task | null;
  phases: Phase[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canEdit: boolean;
  onTaskDeleted?: () => void;
}

export function TaskDetailPanel({
  task,
  phases,
  open,
  onOpenChange,
  canEdit,
  onTaskDeleted,
}: TaskDetailPanelProps) {
  const updateTask = useMutation(api.tasks.update);
  const updateStatus = useMutation(api.tasks.updateStatus);
  const updatePriority = useMutation(api.tasks.updatePriority);
  const removeTask = useMutation(api.tasks.remove);

  const handleFieldUpdate = useCallback(
    async (field: string, value: unknown) => {
      if (!task) return;

      try {
        if (field === "status") {
          await updateStatus({
            id: task._id,
            status: value as Task["status"],
          });
        } else if (field === "priority") {
          await updatePriority({
            id: task._id,
            priority: value as Task["priority"],
          });
        } else {
          await updateTask({
            id: task._id,
            [field]: value,
          });
        }
      } catch {
        toast.error(`Failed to update ${field}`);
      }
    },
    [task, updateTask, updateStatus, updatePriority]
  );

  const handleDescriptionSave = useCallback(
    async (description: string) => {
      if (!task) return;
      try {
        await updateTask({ id: task._id, description });
      } catch {
        toast.error("Failed to update description");
      }
    },
    [task, updateTask]
  );

  const handleNotesSave = useCallback(
    async (notes: string) => {
      if (!task) return;
      try {
        await updateTask({ id: task._id, notes });
      } catch {
        toast.error("Failed to update notes");
      }
    },
    [task, updateTask]
  );

  const handleDelete = useCallback(async () => {
    if (!task) return;
    try {
      await removeTask({ id: task._id });
      toast.success("Task deleted");
      onOpenChange(false);
      onTaskDeleted?.();
    } catch {
      toast.error("Failed to delete task");
    }
  }, [task, removeTask, onOpenChange, onTaskDeleted]);

  if (!task) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[480px]"
        showCloseButton
      >
        {/* Visually hidden title for accessibility */}
        <SheetHeader className="sr-only">
          <SheetTitle>{task.title}</SheetTitle>
        </SheetHeader>

        <ScrollArea className="h-full">
          <div className="flex flex-col">
            {/* Header with title, status, priority */}
            <TaskDetailHeader task={task} canEdit={canEdit} onDelete={canEdit ? handleDelete : undefined} />

            {/* Field grid */}
            <TaskDetailFields
              task={task}
              phases={phases}
              canEdit={canEdit}
              onUpdate={handleFieldUpdate}
            />

            {/* Notes */}
            <TaskDetailNotes
              notes={task.notes}
              canEdit={canEdit}
              onSave={handleNotesSave}
            />

            {/* Description */}
            <TaskDetailDescription
              description={task.description}
              canEdit={canEdit}
              onSave={handleDescriptionSave}
            />

            {/* Comments section */}
            <div className="border-t border-border">
              <div className="px-4 py-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Comments
                </span>
              </div>
              <div className="h-[300px]">
                <CommentList
                  projectId={task.projectId}
                  parentId={task._id}
                  parentType="task"
                  canComment={canEdit}
                />
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
