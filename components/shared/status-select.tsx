"use client";

import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TaskStatus = "backlog" | "todo" | "in_progress" | "in_review" | "done";

interface StatusSelectProps {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
}

interface StatusOption {
  value: TaskStatus;
  label: string;
  dotClass: string;
}

const statusOptions: StatusOption[] = [
  {
    value: "backlog",
    label: "Backlog",
    dotClass: "bg-muted-foreground",
  },
  {
    value: "todo",
    label: "Todo",
    dotClass: "bg-blue-500 dark:bg-blue-400",
  },
  {
    value: "in_progress",
    label: "In Progress",
    dotClass: "bg-amber-500 dark:bg-amber-400",
  },
  {
    value: "in_review",
    label: "In Review",
    dotClass: "bg-purple-500 dark:bg-purple-400",
  },
  {
    value: "done",
    label: "Done",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
];

function StatusDot({ className }: { className: string }) {
  return (
    <span
      className={cn("size-2 shrink-0 rounded-full", className)}
      aria-hidden="true"
    />
  );
}

export function StatusSelect({ value, onChange, disabled }: StatusSelectProps) {
  const currentOption = statusOptions.find((opt) => opt.value === value);

  return (
    <Select
      value={value}
      onValueChange={(val) => onChange(val as TaskStatus)}
      disabled={disabled}
    >
      <SelectTrigger className="h-7 gap-1.5 border-none bg-transparent px-1.5 shadow-none hover:bg-muted/50 focus-visible:ring-0 dark:bg-transparent dark:hover:bg-muted/30">
        <SelectValue>
          {currentOption && (
            <span className="flex items-center gap-1.5">
              <StatusDot className={currentOption.dotClass} />
              <span className="text-xs">{currentOption.label}</span>
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="start">
        {statusOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <span className="flex items-center gap-2">
              <StatusDot className={option.dotClass} />
              <span>{option.label}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export type { TaskStatus, StatusSelectProps };
