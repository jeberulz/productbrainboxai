import type { GenerationPhases, GenerationPhaseTasks } from "@/lib/types";

interface TaskWaveProgress {
  totalPhases: number;
  completedPhases: number;
  currentPhaseName: string | undefined;
  currentPhaseIndex: number | undefined;
  totalTasksGenerated: number;
  totalDeliverablesGenerated: number;
  progressPercent: number;
}

interface GenerationStatusResult {
  isGenerating: boolean;
  generationStatus: string | null;
  generationPhases: GenerationPhases | undefined;
  generationError: string | null;
  isComplete: boolean;
  isError: boolean;
  taskWaveProgress: TaskWaveProgress | null;
}

const EMPTY_GENERATION_RESULT: GenerationStatusResult = {
  isGenerating: false,
  generationStatus: null,
  generationPhases: undefined,
  generationError: null,
  isComplete: false,
  isError: false,
  taskWaveProgress: null,
};

interface ProjectLike {
  generationStatus?: string;
  generationPhases?: GenerationPhases;
  generationError?: string;
}

export function useGenerationStatus(
  project: ProjectLike | null | undefined
): GenerationStatusResult {
  if (project == null) {
    return EMPTY_GENERATION_RESULT;
  }
  const status = project.generationStatus;

  const isGenerating =
    status === "generating_structure" ||
    status === "generating_tasks" ||
    status === "generating_research";

  // Compute wave-level progress for the tasks phase
  const tasksPhase: GenerationPhaseTasks | undefined =
    project.generationPhases?.tasks;
  let taskWaveProgress: TaskWaveProgress | null = null;

  if (tasksPhase?.totalPhases && tasksPhase.totalPhases > 0) {
    const completedPhases = tasksPhase.completedPhases ?? 0;
    const progressPercent = Math.round(
      (completedPhases / tasksPhase.totalPhases) * 100
    );
    taskWaveProgress = {
      totalPhases: tasksPhase.totalPhases,
      completedPhases,
      currentPhaseName: tasksPhase.currentPhaseName,
      currentPhaseIndex: tasksPhase.currentPhaseIndex,
      totalTasksGenerated: tasksPhase.totalTasksGenerated ?? 0,
      totalDeliverablesGenerated: tasksPhase.totalDeliverablesGenerated ?? 0,
      progressPercent,
    };
  }

  return {
    isGenerating,
    generationStatus: status ?? null,
    generationPhases: project.generationPhases,
    generationError: project.generationError ?? null,
    isComplete: status === "complete",
    isError: status === "error",
    taskWaveProgress,
  };
}
