"use client";

import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { HugeiconsIcon } from "@hugeicons/react";
import { FilterIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import type { Phase, TaskStatus, TaskPriority } from "@/lib/types";
import { TASK_STATUSES, TASK_PRIORITIES } from "@/lib/types";

export interface TaskFiltersState {
  statuses: TaskStatus[];
  priorities: TaskPriority[];
  phaseId: string | null;
}

interface TaskFiltersProps {
  filters: TaskFiltersState;
  onFiltersChange: (filters: TaskFiltersState) => void;
  phases: Phase[];
}

export function TaskFilters({
  filters,
  onFiltersChange,
  phases,
}: TaskFiltersProps) {
  const activeFilterCount =
    filters.statuses.length +
    filters.priorities.length +
    (filters.phaseId ? 1 : 0);

  const handleStatusToggle = useCallback(
    (status: TaskStatus) => {
      const next = filters.statuses.includes(status)
        ? filters.statuses.filter((s) => s !== status)
        : [...filters.statuses, status];
      onFiltersChange({ ...filters, statuses: next });
    },
    [filters, onFiltersChange]
  );

  const handlePriorityToggle = useCallback(
    (priority: TaskPriority) => {
      const next = filters.priorities.includes(priority)
        ? filters.priorities.filter((p) => p !== priority)
        : [...filters.priorities, priority];
      onFiltersChange({ ...filters, priorities: next });
    },
    [filters, onFiltersChange]
  );

  const handlePhaseChange = useCallback(
    (value: string) => {
      onFiltersChange({
        ...filters,
        phaseId: value === "all" ? null : value,
      });
    },
    [filters, onFiltersChange]
  );

  const handleClearFilters = useCallback(() => {
    onFiltersChange({ statuses: [], priorities: [], phaseId: null });
  }, [onFiltersChange]);

  return (
    <div className="flex items-center gap-2">
      {/* Status filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <HugeiconsIcon
              icon={FilterIcon}
              strokeWidth={2}
              className="size-3.5"
            />
            <span>Status</span>
            {filters.statuses.length > 0 && (
              <Badge
                variant="secondary"
                className="ml-0.5 h-4 min-w-4 px-1 text-[10px]"
              >
                {filters.statuses.length}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-48 p-2">
          <div className="flex flex-col gap-1">
            {TASK_STATUSES.map((statusConfig) => (
              <label
                key={statusConfig.value}
                className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-muted/50"
              >
                <Checkbox
                  checked={filters.statuses.includes(statusConfig.value)}
                  onCheckedChange={() =>
                    handleStatusToggle(statusConfig.value)
                  }
                />
                <span className={statusConfig.color}>
                  {statusConfig.label}
                </span>
              </label>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {/* Priority filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <HugeiconsIcon
              icon={FilterIcon}
              strokeWidth={2}
              className="size-3.5"
            />
            <span>Priority</span>
            {filters.priorities.length > 0 && (
              <Badge
                variant="secondary"
                className="ml-0.5 h-4 min-w-4 px-1 text-[10px]"
              >
                {filters.priorities.length}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-48 p-2">
          <div className="flex flex-col gap-1">
            {TASK_PRIORITIES.map((priorityConfig) => (
              <label
                key={priorityConfig.value}
                className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-muted/50"
              >
                <Checkbox
                  checked={filters.priorities.includes(priorityConfig.value)}
                  onCheckedChange={() =>
                    handlePriorityToggle(priorityConfig.value)
                  }
                />
                <span className={priorityConfig.color}>
                  {priorityConfig.label}
                </span>
              </label>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {/* Phase filter */}
      <Select
        value={filters.phaseId ?? "all"}
        onValueChange={handlePhaseChange}
      >
        <SelectTrigger className="h-7 w-auto gap-1.5 border-border bg-transparent px-2 text-xs">
          <SelectValue placeholder="Phase" />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          <SelectItem value="all">All Phases</SelectItem>
          {phases.map((phase) => (
            <SelectItem key={phase._id} value={phase._id}>
              <span className="flex items-center gap-2">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: phase.color }}
                />
                <span>{phase.name}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Clear filters */}
      {activeFilterCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 text-muted-foreground"
          onClick={handleClearFilters}
        >
          <HugeiconsIcon
            icon={Cancel01Icon}
            strokeWidth={2}
            className="size-3"
          />
          <span>Clear ({activeFilterCount})</span>
        </Button>
      )}
    </div>
  );
}
