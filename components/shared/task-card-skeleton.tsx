import { Skeleton } from "@/components/ui/skeleton";

export function TaskCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
      {/* Top row: identifier + priority */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-3.5 w-12" />
        <Skeleton className="size-4 rounded-full" />
      </div>

      {/* Title */}
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>

      {/* Bottom row: phase tag + status */}
      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-16" />
      </div>
    </div>
  );
}
