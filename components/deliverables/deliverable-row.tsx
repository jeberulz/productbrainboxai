"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import type { Deliverable, DeliverableStatus, ProjectMember } from "@/lib/types";
import { DELIVERABLE_STATUSES } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface DeliverableRowProps {
  deliverable: Deliverable;
  members: ProjectMember[];
  canEdit: boolean;
  onStatusChange: (id: Id<"deliverables">, status: DeliverableStatus) => void;
}

const statusDotClasses: Record<DeliverableStatus, string> = {
  not_started: "border-muted-foreground/40",
  in_progress: "border-amber-500 dark:border-amber-400 bg-amber-500/20",
  in_review: "border-purple-500 dark:border-purple-400 bg-purple-500/20",
  complete: "border-emerald-500 dark:border-emerald-400 bg-emerald-500",
};

const STATUS_CYCLE: DeliverableStatus[] = [
  "not_started",
  "in_progress",
  "in_review",
  "complete",
];

export function DeliverableRow({
  deliverable,
  members,
  canEdit,
  onStatusChange,
}: DeliverableRowProps) {
  const handleStatusCycle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!canEdit) return;
      const currentIndex = STATUS_CYCLE.indexOf(deliverable.status);
      const nextIndex = (currentIndex + 1) % STATUS_CYCLE.length;
      onStatusChange(deliverable._id, STATUS_CYCLE[nextIndex]);
    },
    [canEdit, deliverable.status, deliverable._id, onStatusChange]
  );

  const handleSelectStatusChange = useCallback(
    (value: string) => {
      onStatusChange(deliverable._id, value as DeliverableStatus);
    },
    [deliverable._id, onStatusChange]
  );

  // Resolve assignee name from members
  const assignee = deliverable.assigneeId
    ? members.find(
        (m) =>
          m.userId === deliverable.assigneeId ||
          m.email === deliverable.assigneeId
      )
    : undefined;

  const assigneeName = assignee?.name ?? (deliverable.assigneeId ? "Unknown" : undefined);
  const assigneeInitial = assigneeName ? assigneeName.charAt(0).toUpperCase() : undefined;

  return (
    <div
      className={cn(
        "group flex h-9 items-center border-b border-border px-4 transition-colors duration-100",
        "hover:bg-muted/30"
      )}
      role="row"
    >
      {/* Status checkbox */}
      <div className="w-8 shrink-0">
        {canEdit ? (
          <button
            type="button"
            className={cn(
              "flex size-4 items-center justify-center rounded-sm border transition-colors",
              statusDotClasses[deliverable.status]
            )}
            onClick={handleStatusCycle}
            aria-label={`Status: ${deliverable.status}. Click to cycle.`}
          >
            {deliverable.status === "complete" && (
              <svg
                className="size-2.5 text-emerald-50"
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.5 6L5 8.5L9.5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        ) : (
          <div
            className={cn(
              "flex size-4 items-center justify-center rounded-sm border",
              statusDotClasses[deliverable.status]
            )}
            aria-label={`Status: ${deliverable.status}`}
          >
            {deliverable.status === "complete" && (
              <svg
                className="size-2.5 text-emerald-50"
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.5 6L5 8.5L9.5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        )}
      </div>

      {/* Name — flexible */}
      <div className="min-w-0 flex-1 px-2">
        <span
          className={cn(
            "block truncate text-xs font-medium text-foreground",
            deliverable.status === "complete" &&
              "line-through text-muted-foreground"
          )}
        >
          {deliverable.name}
        </span>
      </div>

      {/* Format badge */}
      <div className="hidden w-24 shrink-0 md:flex md:items-center">
        <Badge
          variant="outline"
          className="text-[10px] font-medium uppercase tracking-wide"
        >
          {deliverable.format}
        </Badge>
      </div>

      {/* Status dropdown */}
      <div className="w-28 shrink-0">
        {canEdit ? (
          <Select
            value={deliverable.status}
            onValueChange={handleSelectStatusChange}
          >
            <SelectTrigger
              className="h-6 w-auto gap-1 border-none bg-transparent px-1.5 text-[11px] shadow-none focus:ring-0"
              onClick={(e) => e.stopPropagation()}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {DELIVERABLE_STATUSES.map((sc) => (
                <SelectItem key={sc.value} value={sc.value}>
                  <span className={cn("text-xs", sc.color)}>{sc.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <span
            className={cn(
              "text-[11px]",
              DELIVERABLE_STATUSES.find((s) => s.value === deliverable.status)
                ?.color ?? "text-muted-foreground"
            )}
          >
            {DELIVERABLE_STATUSES.find((s) => s.value === deliverable.status)
              ?.label ?? deliverable.status}
          </span>
        )}
      </div>

      {/* Day due */}
      <div className="flex w-16 shrink-0 items-center justify-end gap-1">
        <HugeiconsIcon
          icon={Calendar03Icon}
          strokeWidth={2}
          className="size-3 text-muted-foreground/60"
        />
        <span className="text-[11px] text-muted-foreground">
          Day {deliverable.dayDue}
        </span>
      </div>

      {/* Assignee */}
      <div className="hidden w-20 shrink-0 items-center justify-end lg:flex">
        {assigneeName ? (
          <div className="flex items-center gap-1.5">
            <div className="flex size-5 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground">
              {assigneeInitial}
            </div>
            <span className="max-w-14 truncate text-[11px] text-muted-foreground">
              {assigneeName}
            </span>
          </div>
        ) : (
          <span className="text-[11px] text-muted-foreground/40">--</span>
        )}
      </div>
    </div>
  );
}
