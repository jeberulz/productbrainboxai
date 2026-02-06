import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type TaskStatus = "backlog" | "todo" | "in_progress" | "in_review" | "done";

interface StatusBadgeProps {
  status: TaskStatus;
}

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  backlog: {
    label: "Backlog",
    className: "bg-muted/60 text-muted-foreground border-muted-foreground/20",
  },
  todo: {
    label: "Todo",
    className:
      "bg-blue-500/10 text-blue-500 border-blue-500/20 dark:bg-blue-400/15 dark:text-blue-400",
  },
  in_progress: {
    label: "In Progress",
    className:
      "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-400/15 dark:text-amber-400",
  },
  in_review: {
    label: "In Review",
    className:
      "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:bg-purple-400/15 dark:text-purple-400",
  },
  done: {
    label: "Done",
    className:
      "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-400",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge
      variant="outline"
      className={cn("text-[11px] font-medium status-transition", config.className)}
    >
      {config.label}
    </Badge>
  );
}

export type { TaskStatus, StatusBadgeProps };
