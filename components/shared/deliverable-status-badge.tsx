import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type DeliverableStatus = "not_started" | "in_progress" | "completed";

interface DeliverableStatusBadgeProps {
  status: DeliverableStatus;
}

const deliverableStatusConfig: Record<
  DeliverableStatus,
  { label: string; className: string }
> = {
  not_started: {
    label: "Not Started",
    className: "bg-muted/60 text-muted-foreground border-muted-foreground/20",
  },
  in_progress: {
    label: "In Progress",
    className:
      "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-400/15 dark:text-amber-400",
  },
  completed: {
    label: "Completed",
    className:
      "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-400",
  },
};

export function DeliverableStatusBadge({
  status,
}: DeliverableStatusBadgeProps) {
  const config = deliverableStatusConfig[status];

  return (
    <Badge
      variant="outline"
      className={cn("text-[11px] font-medium", config.className)}
    >
      {config.label}
    </Badge>
  );
}

export type { DeliverableStatus, DeliverableStatusBadgeProps };
