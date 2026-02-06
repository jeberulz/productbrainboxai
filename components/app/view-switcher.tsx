"use client";

import { usePathname, useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ListViewIcon,
  KanbanIcon,
  TimelineIcon,
} from "@hugeicons/core-free-icons";

interface ViewOption {
  label: string;
  value: string;
  icon: typeof ListViewIcon;
  shortcut: string;
}

const views: ViewOption[] = [
  { label: "List", value: "tasks", icon: ListViewIcon, shortcut: "L" },
  { label: "Board", value: "board", icon: KanbanIcon, shortcut: "B" },
  { label: "Timeline", value: "timeline", icon: TimelineIcon, shortcut: "T" },
];

export function ViewSwitcher() {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const projectSlug = params?.projectSlug as string | undefined;

  if (!projectSlug) {
    return null;
  }

  function getActiveView(): string {
    const segments = pathname.split("/");
    const lastSegment = segments[segments.length - 1];
    if (views.some((v) => v.value === lastSegment)) {
      return lastSegment;
    }
    return "";
  }

  const activeView = getActiveView();

  function handleViewChange(value: string) {
    router.push(`/${projectSlug}/${value}`);
  }

  return (
    <div className="flex items-center gap-0.5 rounded-md border border-border bg-muted/50 p-0.5">
      {views.map((view) => {
        const isActive = view.value === activeView;
        return (
          <Tooltip key={view.value}>
            <TooltipTrigger asChild>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                size="icon-xs"
                onClick={() => handleViewChange(view.value)}
                className={
                  isActive
                    ? "bg-background text-primary shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }
              >
                <HugeiconsIcon icon={view.icon} strokeWidth={2} className="size-3.5" />
                <span className="sr-only">{view.label}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {view.label} view ({view.shortcut})
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
