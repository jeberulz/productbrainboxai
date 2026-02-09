"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle02Icon,
  Cancel01Icon,
  Alert02Icon,
  AiGenerativeIcon,
  ArrowReloadHorizontalIcon,
} from "@hugeicons/core-free-icons";
import type { Id } from "@/convex/_generated/dataModel";
import type { GenerationPhases } from "@/lib/types";

interface TaskWaveProgressData {
  totalPhases: number;
  completedPhases: number;
  currentPhaseName?: string;
  totalTasksGenerated: number;
  totalDeliverablesGenerated: number;
  progressPercent: number;
}

interface GenerationProgressProps {
  projectId: Id<"projects">;
  generationStatus: string;
  generationPhases?: GenerationPhases;
  generationError?: string;
  taskWaveProgress?: TaskWaveProgressData | null;
}

interface StepConfig {
  key: keyof GenerationPhases;
  label: string;
  activeLabel: string;
}

const STEPS: StepConfig[] = [
  {
    key: "structure",
    label: "Setting up phases & schedule",
    activeLabel: "Setting up phases & schedule...",
  },
  {
    key: "tasks",
    label: "Generating tasks & deliverables",
    activeLabel: "Generating tasks & deliverables...",
  },
  {
    key: "research",
    label: "Building research hub",
    activeLabel: "Building research hub...",
  },
];

const WARNING_THRESHOLD_S = 300; // 5 minutes

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function StepIcon({ status }: { status: string }) {
  switch (status) {
    case "done":
      return (
        <HugeiconsIcon
          icon={CheckmarkCircle02Icon}
          size={18}
          className="text-primary"
        />
      );
    case "in_progress":
      return (
        <span className="relative flex h-[18px] w-[18px] items-center justify-center">
          <span className="absolute inline-flex h-3 w-3 animate-ping rounded-full bg-primary/60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
        </span>
      );
    case "error":
      return (
        <HugeiconsIcon
          icon={Alert02Icon}
          size={18}
          className="text-destructive"
        />
      );
    default:
      return (
        <span className="inline-flex h-[18px] w-[18px] items-center justify-center">
          <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
        </span>
      );
  }
}

export function GenerationProgress({
  projectId,
  generationStatus,
  generationPhases,
  generationError,
  taskWaveProgress,
}: GenerationProgressProps) {
  const cancelGeneration = useMutation(api.projects.cancelGeneration);
  const retryGeneration = useMutation(api.projects.retryGeneration);
  const [dismissed, setDismissed] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wasGeneratingRef = useRef(false);

  const isComplete = generationStatus === "complete";
  const isError = generationStatus === "error";
  const isCancelled = generationStatus === "cancelled";
  const isGenerating =
    generationStatus === "generating_structure" ||
    generationStatus === "generating_tasks" ||
    generationStatus === "generating_research";

  // Reset elapsed when generation starts (outside effect to avoid lint warning)
  if (isGenerating && !wasGeneratingRef.current) {
    wasGeneratingRef.current = true;
    setElapsed(0);
  } else if (!isGenerating && wasGeneratingRef.current) {
    wasGeneratingRef.current = false;
  }

  // Elapsed time tracker
  useEffect(() => {
    if (isGenerating) {
      intervalRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [isGenerating]);

  // Auto-dismiss after completion
  useEffect(() => {
    if (isComplete) {
      const timer = setTimeout(() => setDismissed(true), 10000);
      return () => clearTimeout(timer);
    }
  }, [isComplete]);

  if (dismissed || isCancelled || (!isGenerating && !isComplete && !isError)) {
    return null;
  }

  const showWarning = isGenerating && elapsed >= WARNING_THRESHOLD_S;

  const handleCancel = async () => {
    try {
      await cancelGeneration({ id: projectId });
      toast.success("Generation cancelled");
    } catch {
      toast.error("Failed to cancel generation");
    }
  };

  const handleReset = async () => {
    try {
      await retryGeneration({ id: projectId, forceFullRestart: true });
      toast.success("Restarting generation...");
    } catch {
      toast.error("Failed to reset generation");
    }
  };

  const handleRetry = async () => {
    try {
      await retryGeneration({ id: projectId });
      toast.success("Retrying generation...");
    } catch {
      toast.error("Failed to retry generation");
    }
  };

  return (
    <Card className="border-primary/20 bg-card">
      <CardContent className="p-5">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isComplete ? (
              <HugeiconsIcon
                icon={CheckmarkCircle02Icon}
                size={20}
                className="text-primary"
              />
            ) : isError ? (
              <HugeiconsIcon
                icon={Alert02Icon}
                size={20}
                className="text-destructive"
              />
            ) : (
              <HugeiconsIcon
                icon={AiGenerativeIcon}
                size={20}
                className="text-primary"
              />
            )}
            <span className="text-sm font-medium">
              {isComplete
                ? "Your sprint plan is ready"
                : isError
                  ? "Generation failed"
                  : "Generating your sprint plan..."}
            </span>
            {isGenerating && (
              <span className="text-xs text-muted-foreground">
                {formatElapsed(elapsed)}
              </span>
            )}
          </div>
          {isGenerating && (
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-7 text-xs text-muted-foreground"
              >
                <HugeiconsIcon icon={ArrowReloadHorizontalIcon} size={14} />
                Reset
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                className="h-7 text-xs text-muted-foreground"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
                Cancel
              </Button>
            </div>
          )}
        </div>

        {/* Warning banner */}
        {showWarning && (
          <div className="mb-3 rounded-md bg-chart-4/10 p-2.5">
            <p className="text-xs text-chart-4">
              This is taking longer than expected. You can cancel and retry if
              needed.
            </p>
          </div>
        )}

        {/* Steps */}
        <div className="space-y-3">
          {STEPS.map((step) => {
            const phaseStatus =
              generationPhases?.[step.key]?.status ?? "pending";
            const phaseError = generationPhases?.[step.key]?.error;

            // Determine the active label — dynamic for tasks when wave progress exists
            const isTaskStep = step.key === "tasks";
            const hasWaveProgress =
              isTaskStep && taskWaveProgress && taskWaveProgress.totalPhases > 0;
            const phaseNum = hasWaveProgress
              ? Math.min(
                  taskWaveProgress.completedPhases + 1,
                  taskWaveProgress.totalPhases,
                )
              : 0;
            const usePhaseLabel =
              hasWaveProgress &&
              taskWaveProgress.completedPhases < taskWaveProgress.totalPhases;
            const activeLabel =
              usePhaseLabel
                ? `Generating tasks: Phase ${phaseNum} of ${taskWaveProgress.totalPhases}...`
                : step.activeLabel;

            return (
              <div key={step.key} className="flex items-start gap-3">
                <div className="mt-0.5 flex-shrink-0">
                  <StepIcon status={phaseStatus} />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm ${
                      phaseStatus === "done"
                        ? "text-foreground"
                        : phaseStatus === "in_progress"
                          ? "text-foreground"
                          : phaseStatus === "error"
                            ? "text-destructive"
                            : "text-muted-foreground"
                    }`}
                  >
                    {phaseStatus === "in_progress"
                      ? activeLabel
                      : step.label}
                  </p>
                  {/* Wave progress bar and details for tasks step */}
                  {isTaskStep &&
                    phaseStatus === "in_progress" &&
                    hasWaveProgress && (
                      <div className="mt-1.5 space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-500"
                            style={{
                              width: `${taskWaveProgress.progressPercent}%`,
                            }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Phase {Math.min(taskWaveProgress.completedPhases + 1, taskWaveProgress.totalPhases)} of{" "}
                          {taskWaveProgress.totalPhases}
                          {taskWaveProgress.currentPhaseName
                            ? `: ${taskWaveProgress.currentPhaseName}`
                            : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {taskWaveProgress.totalTasksGenerated} tasks,{" "}
                          {taskWaveProgress.totalDeliverablesGenerated}{" "}
                          deliverables
                        </p>
                      </div>
                    )}
                  {/* Show final counts when tasks step is done */}
                  {isTaskStep &&
                    phaseStatus === "done" &&
                    taskWaveProgress &&
                    taskWaveProgress.totalTasksGenerated > 0 && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {taskWaveProgress.totalTasksGenerated} tasks,{" "}
                        {taskWaveProgress.totalDeliverablesGenerated}{" "}
                        deliverables generated
                      </p>
                    )}
                  {phaseStatus === "error" && phaseError && (
                    <p className="mt-0.5 text-xs text-destructive/80 truncate">
                      {phaseError}
                    </p>
                  )}
                </div>
                {phaseStatus === "done" && (
                  <span className="text-xs text-muted-foreground">Done</span>
                )}
              </div>
            );
          })}
        </div>

        {/* "You can start working" message */}
        {isGenerating &&
          taskWaveProgress?.completedPhases &&
          taskWaveProgress.completedPhases >= 1 && (
            <p className="mt-3 text-xs text-primary">
              Tasks are appearing as they&#39;re generated — you can start
              working now.
            </p>
          )}

        {/* Error actions */}
        {isError && (
          <div className="mt-4 flex items-center gap-3 rounded-md bg-destructive/10 p-3">
            <p className="flex-1 text-xs text-destructive">
              {generationError ?? "An unexpected error occurred."}
            </p>
            <Button variant="outline" size="sm" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        )}

        {/* Complete action */}
        {isComplete && (
          <div className="mt-3 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDismissed(true)}
              className="text-xs text-muted-foreground"
            >
              Dismiss
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
