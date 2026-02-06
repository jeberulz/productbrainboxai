import { Skeleton } from "@/components/ui/skeleton";
import { TaskRowSkeleton } from "@/components/shared/task-row-skeleton";
import { TaskCardSkeleton } from "@/components/shared/task-card-skeleton";

type PageSkeletonVariant = "list" | "board" | "detail";

interface PageSkeletonProps {
  variant?: PageSkeletonVariant;
}

function ListSkeleton() {
  return (
    <div className="flex flex-col">
      {/* Toolbar area */}
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-7 w-20" />
        <div className="flex-1" />
        <Skeleton className="h-7 w-7" />
        <Skeleton className="h-7 w-7" />
      </div>

      {/* Rows */}
      <TaskRowSkeleton />
      <TaskRowSkeleton />
      <TaskRowSkeleton />
      <TaskRowSkeleton />
      <TaskRowSkeleton />
      <TaskRowSkeleton />
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden px-4 py-3">
      {/* 4 columns */}
      {Array.from({ length: 4 }).map((_, colIndex) => (
        <div key={colIndex} className="flex w-72 shrink-0 flex-col gap-3">
          {/* Column header */}
          <div className="flex items-center gap-2 py-1">
            <Skeleton className="size-2 rounded-full" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-5" />
          </div>

          {/* Cards per column */}
          {Array.from({ length: colIndex === 0 ? 3 : colIndex === 1 ? 2 : colIndex === 2 ? 3 : 1 }).map(
            (_, cardIndex) => (
              <TaskCardSkeleton key={cardIndex} />
            )
          )}
        </div>
      ))}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="flex h-full">
      {/* Main content */}
      <div className="flex flex-1 flex-col gap-6 p-6">
        {/* Back button + breadcrumb */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-32" />
        </div>

        {/* Title */}
        <Skeleton className="h-7 w-2/3" />

        {/* Description area */}
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>

        {/* Activity section */}
        <div className="mt-4 flex flex-col gap-3">
          <Skeleton className="h-5 w-20" />
          <div className="flex items-start gap-3">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>
      </div>

      {/* Side panel */}
      <div className="flex w-64 shrink-0 flex-col gap-4 border-l border-border p-4">
        <Skeleton className="h-5 w-16" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-5 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton({ variant = "list" }: PageSkeletonProps) {
  return (
    <div className="flex flex-1 flex-col">
      {/* Page title */}
      <div className="flex items-center gap-3 px-6 py-5">
        <Skeleton className="h-7 w-48" />
      </div>

      {/* Content */}
      {variant === "list" && <ListSkeleton />}
      {variant === "board" && <BoardSkeleton />}
      {variant === "detail" && <DetailSkeleton />}
    </div>
  );
}

export type { PageSkeletonProps, PageSkeletonVariant };
