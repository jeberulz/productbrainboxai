import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  AlertCircleIcon,
  ArrowUp01Icon,
  MinusSignIcon,
  ArrowDown01Icon,
} from "@hugeicons/core-free-icons";

type TaskPriority = "urgent" | "high" | "medium" | "low";

interface PriorityIconProps {
  priority: TaskPriority;
  className?: string;
}

const priorityConfig: Record<
  TaskPriority,
  { icon: IconSvgElement; colorClass: string }
> = {
  urgent: {
    icon: AlertCircleIcon,
    colorClass: "text-red-500 dark:text-red-400",
  },
  high: {
    icon: ArrowUp01Icon,
    colorClass: "text-orange-500 dark:text-orange-400",
  },
  medium: {
    icon: MinusSignIcon,
    colorClass: "text-yellow-500 dark:text-yellow-400",
  },
  low: {
    icon: ArrowDown01Icon,
    colorClass: "text-blue-400 dark:text-blue-400",
  },
};

export function PriorityIcon({ priority, className }: PriorityIconProps) {
  const config = priorityConfig[priority];

  return (
    <HugeiconsIcon
      icon={config.icon}
      strokeWidth={2}
      className={cn("size-4 status-transition", config.colorClass, className)}
    />
  );
}

export type { TaskPriority, PriorityIconProps };
