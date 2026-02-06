"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PriorityIcon } from "@/components/shared/priority-icon";

type TaskPriority = "urgent" | "high" | "medium" | "low";

interface PrioritySelectProps {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
  disabled?: boolean;
}

interface PriorityOption {
  value: TaskPriority;
  label: string;
}

const priorityOptions: PriorityOption[] = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

export function PrioritySelect({
  value,
  onChange,
  disabled,
}: PrioritySelectProps) {
  const currentOption = priorityOptions.find((opt) => opt.value === value);

  return (
    <Select
      value={value}
      onValueChange={(val) => onChange(val as TaskPriority)}
      disabled={disabled}
    >
      <SelectTrigger className="h-7 gap-1.5 border-none bg-transparent px-1.5 shadow-none hover:bg-muted/50 focus-visible:ring-0 dark:bg-transparent dark:hover:bg-muted/30 status-transition">
        <SelectValue>
          {currentOption && (
            <span className="flex items-center gap-1.5">
              <PriorityIcon priority={currentOption.value} className="size-3.5" />
              <span className="text-xs">{currentOption.label}</span>
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="start">
        {priorityOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <span className="flex items-center gap-2">
              <PriorityIcon priority={option.value} className="size-3.5" />
              <span>{option.label}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export type { TaskPriority, PrioritySelectProps };
