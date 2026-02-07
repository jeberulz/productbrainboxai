"use client";

import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useProject } from "@/hooks/use-project";
import { useGenerationStatus } from "@/hooks/use-generation-status";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { PhaseProgress } from "@/components/dashboard/phase-progress";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { UpcomingDeliverables } from "@/components/dashboard/upcoming-deliverables";
import { GenerationProgress } from "@/components/projects/generation-progress";
import { Badge } from "@/components/ui/badge";
import type { Task, Deliverable } from "@/lib/types";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="space-y-1">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>

      {/* Stats row skeleton */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3 rounded-md border border-border/50 p-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="size-8 rounded-md" />
            </div>
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>

      {/* Content grid skeleton */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Phase progress skeleton */}
        <div className="space-y-4 rounded-md border border-border/50 p-4">
          <Skeleton className="h-5 w-32" />
          <div className="space-y-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-2 rounded-full" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="h-1.5 w-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Activity skeleton */}
        <div className="space-y-4 rounded-md border border-border/50 p-4">
          <Skeleton className="h-5 w-32" />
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
        </div>
      </div>

      {/* Deliverables skeleton */}
      <div className="space-y-4 rounded-md border border-border/50 p-4">
        <Skeleton className="h-5 w-44" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-md border border-border/50 px-3 py-2.5">
              <Skeleton className="size-2 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-48" />
                <div className="flex gap-2">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
              <Skeleton className="h-3 w-10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const params = useParams();
  const projectSlug = params?.projectSlug as string;
  const { project, phases, isLoading: projectLoading } = useProject(projectSlug);

  const tasks = useQuery(
    api.tasks.getByProject,
    project?._id ? { projectId: project._id } : "skip"
  ) as Task[] | undefined;

  const deliverables = useQuery(
    api.deliverables.getByProject,
    project?._id ? { projectId: project._id } : "skip"
  ) as Deliverable[] | undefined;

  const {
    isGenerating,
    generationStatus,
    generationPhases,
    generationError,
    isComplete: generationComplete,
    isError: generationFailed,
    taskWaveProgress,
  } = useGenerationStatus(project);

  const isLoading =
    projectLoading ||
    (project !== null && project !== undefined && tasks === undefined) ||
    (project !== null && project !== undefined && deliverables === undefined);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!project) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">
          Project not found
        </h1>
        <p className="text-sm text-muted-foreground">
          The project you are looking for does not exist or you do not have
          access.
        </p>
      </div>
    );
  }

  const safePhases = phases ?? [];
  const safeTasks = tasks ?? [];
  const safeDeliverables = deliverables ?? [];

  const showProgress =
    isGenerating || generationComplete || generationFailed;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          {(project.qualityTier || project.aiModel) && (
            <Badge variant="secondary" className="text-xs">
              {(project.qualityTier ?? (project.aiModel === "claude-haiku" || project.aiModel === "gpt-4o-mini" ? "standard" : "premium")) === "premium"
                ? "Premium"
                : "Standard"}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Overview and key metrics for {project.name}
        </p>
      </div>

      {/* Generation progress (shown during/after AI generation) */}
      {showProgress && generationStatus && (
        <GenerationProgress
          projectId={project._id}
          generationStatus={generationStatus}
          generationPhases={generationPhases}
          generationError={generationError ?? undefined}
          taskWaveProgress={taskWaveProgress}
        />
      )}

      {/* Stats row */}
      <DashboardStats tasks={safeTasks} deliverables={safeDeliverables} />

      {/* Two-column content */}
      <div className="grid gap-6 lg:grid-cols-2">
        <PhaseProgress phases={safePhases} tasks={safeTasks} />
        <RecentActivity projectId={project._id} />
      </div>

      {/* Upcoming deliverables */}
      <UpcomingDeliverables
        deliverables={safeDeliverables}
        phases={safePhases}
      />
    </div>
  );
}
