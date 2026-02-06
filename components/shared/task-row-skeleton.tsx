import { Skeleton } from "@/components/ui/skeleton";

export function TaskRowSkeleton() {
  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
      {/* Checkbox */}
      <Skeleton className="size-4 shrink-0 rounded-sm" />

      {/* Identifier */}
      <Skeleton className="h-4 w-14 shrink-0" />

      {/* Priority icon */}
      <Skeleton className="size-4 shrink-0 rounded-full" />

      {/* Title */}
      <Skeleton className="h-4 flex-1 max-w-xs" />

      {/* Status badge */}
      <Skeleton className="h-5 w-20 shrink-0" />

      {/* Phase tag */}
      <Skeleton className="h-5 w-24 shrink-0" />

      {/* Hours */}
      <Skeleton className="h-4 w-8 shrink-0" />
    </div>
  );
}
