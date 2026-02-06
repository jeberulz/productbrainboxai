"use client";

import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { HugeiconsIcon } from "@hugeicons/react";
import { Activity01Icon } from "@hugeicons/core-free-icons";
import type { Activity } from "@/lib/types";

interface RecentActivityProps {
  projectId: string;
}

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return `${Math.floor(diffDays / 7)}w ago`;
}

function getInitialAndColor(name: string): {
  initial: string;
  colorClass: string;
} {
  const initial = name.charAt(0).toUpperCase();
  const colors = [
    "bg-blue-500/15 text-blue-600 dark:text-blue-400",
    "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    "bg-purple-500/15 text-purple-600 dark:text-purple-400",
    "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    "bg-pink-500/15 text-pink-600 dark:text-pink-400",
    "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
    "bg-red-500/15 text-red-600 dark:text-red-400",
    "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return { initial, colorClass: colors[index] };
}

function ActivitySkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-start gap-3">
          <Skeleton className="size-7 shrink-0 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RecentActivity({ projectId }: RecentActivityProps) {
  const activities = useQuery(api.activity.getByProject, {
    projectId: projectId as Id<"projects">,
  }) as Activity[] | undefined;

  const recentActivities = useMemo(() => {
    if (!activities) return undefined;
    return activities.slice(0, 10);
  }, [activities]);

  const isLoading = recentActivities === undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ActivitySkeleton />
        ) : recentActivities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-md bg-muted">
              <HugeiconsIcon
                icon={Activity01Icon}
                size={20}
                strokeWidth={2}
                className="text-muted-foreground"
              />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              No activity yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground/70">
              Activity will appear here as you work on tasks.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentActivities.map((activity) => {
              const { initial, colorClass } = getInitialAndColor(
                activity.userName
              );
              return (
                <div key={activity._id} className="flex items-start gap-3">
                  <div
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium ${colorClass}`}
                  >
                    {initial}
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <p className="text-sm leading-snug">
                      <span className="font-medium">{activity.userName}</span>{" "}
                      <span className="text-muted-foreground">
                        {activity.action}
                      </span>
                      {activity.details && (
                        <>
                          {" "}
                          <span className="font-medium">
                            {activity.details}
                          </span>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeTime(activity.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
