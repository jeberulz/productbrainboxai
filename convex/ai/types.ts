// AI Sprint Plan Generation — Shared Types
// These types are used across the generation pipeline (actions, mutations, prompts, parsers)

// ---------------------------------------------------------------------------
// Generation status types
// ---------------------------------------------------------------------------

export type GenerationStatus =
  | "idle"
  | "generating_structure"
  | "generating_tasks"
  | "generating_research"
  | "complete"
  | "error"
  | "cancelled";

export type GenerationPhaseStatus = "pending" | "in_progress" | "done" | "error";

export type AIModel =
  | "claude-sonnet-4"
  | "claude-haiku"
  | "gpt-4o"
  | "gpt-4o-mini";

export type AIProvider = "anthropic" | "openai";

// ---------------------------------------------------------------------------
// Quality tier & subscription types
// ---------------------------------------------------------------------------

export type QualityTier = "standard" | "premium";
export type SubscriptionPlan = "free" | "pro" | "team";

/** Maps user-facing quality tier to internal model. Only Anthropic models for now.
 *  GPT models kept in AIModel/pricing for future A/B testing. */
export function resolveModel(tier: QualityTier): AIModel {
  return tier === "premium" ? "claude-sonnet-4" : "claude-haiku";
}

export const PLAN_LIMITS: Record<
  SubscriptionPlan,
  { generationsPerMonth: number; allowedTiers: QualityTier[] }
> = {
  free: { generationsPerMonth: 2, allowedTiers: ["standard"] },
  pro: { generationsPerMonth: 20, allowedTiers: ["standard", "premium"] },
  team: { generationsPerMonth: 50, allowedTiers: ["standard", "premium"] },
};

export type ProjectType =
  | "full-product-design"
  | "website-redesign"
  | "design-system-build"
  | "ux-audit"
  | "mobile-app-design"
  | "dashboard-design"
  | "portfolio-project"
  | "landing-page"
  | "other";

// ---------------------------------------------------------------------------
// LLM Client types
// ---------------------------------------------------------------------------

export interface LLMRequest {
  model: AIModel;
  systemPrompt: string;
  userPrompt: string;
  maxTokens: number;
}

export interface LLMResponse {
  content: string;
  finishReason: "end_turn" | "max_tokens" | "stop" | "length" | "unknown";
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

// ---------------------------------------------------------------------------
// Project input for prompt building
// ---------------------------------------------------------------------------

export interface ProjectInput {
  projectName: string;
  projectDescription: string;
  sprintDuration: number;
  projectType?: string;
  focusAreas?: string[];
  targetAudience?: string;
  knownCompetitors?: string;
  includeResearch: boolean;
}

// ---------------------------------------------------------------------------
// LLM output shapes — must match the JSON schemas in prompts
// ---------------------------------------------------------------------------

/** Phase 1 output: structure (phases + daily schedule) */
export interface StructureOutput {
  phases: GeneratedPhase[];
  dailySchedule: GeneratedScheduleDay[];
  identifierPrefix: string;
}

export interface GeneratedPhase {
  name: string;
  description: string;
  order: number;
  color: string;
  startDay: number;
  endDay: number;
}

export interface GeneratedScheduleDay {
  day: number;
  phase: string;
  morningBlock: string;
  afternoonBlock: string;
  deliverables: string;
  totalHours: number;
}

/** Phase 2 output: tasks + deliverables */
export interface TasksOutput {
  tasks: GeneratedTask[];
  deliverables: GeneratedDeliverable[];
}

export interface GeneratedTask {
  identifier: string;
  day: number;
  phaseIndex: number;
  title: string;
  description: string;
  deliverable: string;
  priority: "urgent" | "high" | "medium";
  estimatedHours: number;
  tools: string[];
  notes: string;
}

export interface GeneratedDeliverable {
  name: string;
  category: string;
  format: string;
  dayDue: number;
  phaseIndex: number;
}

/** Phase 2 output (per-phase wave): tasks + deliverables for a single phase */
export interface PhaseTasksOutput {
  tasks: PhaseGeneratedTask[];
  deliverables: PhaseGeneratedDeliverable[];
}

export interface PhaseGeneratedTask {
  identifier: string;
  day: number;
  title: string;
  description: string;
  deliverable: string;
  priority: "urgent" | "high" | "medium";
  estimatedHours: number;
  tools: string[];
  notes: string;
}

export interface PhaseGeneratedDeliverable {
  name: string;
  category: string;
  format: string;
  dayDue: number;
}

/** Phase 3 output: research brief */
export interface ResearchOutput {
  competitors: GeneratedResearchEntry[];
  heuristics: GeneratedResearchEntry[];
  personas: GeneratedResearchEntry[];
  references: GeneratedResearchEntry[];
}

export interface GeneratedResearchEntry {
  title: string;
  content: string;
  tags?: string[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function getProvider(model: AIModel): AIProvider {
  if (model.startsWith("claude")) {
    return "anthropic";
  }
  return "openai";
}

export function getModelId(model: AIModel): string {
  switch (model) {
    case "claude-sonnet-4":
      return "claude-sonnet-4-20250514";
    case "claude-haiku":
      return "claude-haiku-4-5-20251001";
    case "gpt-4o":
      return "gpt-4o";
    case "gpt-4o-mini":
      return "gpt-4o-mini";
    default:
      throw new Error(`Unknown AI model: ${model}`);
  }
}
