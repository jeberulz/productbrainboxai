"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import type { Id } from "@/convex/_generated/dataModel";
import type { Activity } from "@/lib/types";

interface TaskDetailActivityProps {
  taskId: Id<"tasks">;
}

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function ActivitySkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-start gap-2">
          <Skeleton className="mt-0.5 size-5 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-1">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ActivityEntry({ activity }: { activity: Activity }) {
  return (
    <div className="flex items-start gap-2 py-1">
      <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[9px] font-medium text-muted-foreground">
        {activity.userName.charAt(0).toUpperCase()}
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[11px] font-medium text-foreground">
            {activity.userName}
          </span>
          <span className="text-[10px] text-muted-foreground">
            {formatRelativeTime(activity.createdAt)}
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground">
          {activity.action}
          {activity.details && (
            <span className="text-foreground/70"> {activity.details}</span>
          )}
        </p>
      </div>
    </div>
  );
}

export function TaskDetailActivity({ taskId }: TaskDetailActivityProps) {
  const activities = useQuery(api.activity.getByTask, { taskId }) as
    | Activity[]
    | undefined;

  const isLoading = activities === undefined;

  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <span className="text-xs font-medium text-muted-foreground">
        Activity
      </span>

      {isLoading ? (
        <ActivitySkeleton />
      ) : activities.length === 0 ? (
        <p className="py-2 text-[11px] text-muted-foreground/60">
          No activity yet
        </p>
      ) : (
        <div className="flex flex-col">
          {activities.map((activity) => (
            <ActivityEntry key={activity._id} activity={activity} />
          ))}
        </div>
      )}
    </div>
  );
}
