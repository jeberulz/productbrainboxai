import { z } from "zod";
import type { StructureOutput, TasksOutput, ResearchOutput, PhaseTasksOutput } from "./types";

// ---------------------------------------------------------------------------
// Error class (must be defined before use)
// ---------------------------------------------------------------------------

export class ParseError extends Error {
  constructor(
    message: string,
    public readonly rawContent: string
  ) {
    super(message);
    this.name = "ParseError";
  }
}

// ---------------------------------------------------------------------------
// JSON cleaning + parsing
// ---------------------------------------------------------------------------

function cleanJsonString(raw: string): string {
  // Strip markdown code fences if present
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, "");
  cleaned = cleaned.replace(/\n?```\s*$/i, "");
  cleaned = cleaned.trim();

  // Remove BOM if present
  if (cleaned.charCodeAt(0) === 0xfeff) {
    cleaned = cleaned.slice(1);
  }

  return cleaned;
}

/**
 * Attempt to repair truncated JSON by closing open strings, arrays, and objects.
 * This handles the common case where the LLM response hits maxTokens mid-output.
 */
function repairTruncatedJson(json: string): string {
  let repaired = json.trimEnd();

  // If it ends mid-string, close the string
  // Count unescaped quotes to detect open strings
  let inString = false;
  for (let i = 0; i < repaired.length; i++) {
    if (repaired[i] === "\\" && inString) {
      i++; // skip escaped char
      continue;
    }
    if (repaired[i] === '"') {
      inString = !inString;
    }
  }
  if (inString) {
    repaired += '"';
  }

  // Remove any trailing comma or colon (invalid JSON endings)
  repaired = repaired.replace(/[,:\s]+$/, "");

  // If we're mid-key-value pair (ends with a key like `"field"`), remove the dangling key
  const danglingKeyMatch = repaired.match(/,\s*"[^"]*"\s*$/);
  if (danglingKeyMatch) {
    repaired = repaired.slice(0, -danglingKeyMatch[0].length);
  }

  // Close open brackets/braces
  const stack: string[] = [];
  inString = false;
  for (let i = 0; i < repaired.length; i++) {
    if (repaired[i] === "\\" && inString) {
      i++;
      continue;
    }
    if (repaired[i] === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (repaired[i] === "{") stack.push("}");
    else if (repaired[i] === "[") stack.push("]");
    else if (repaired[i] === "}" || repaired[i] === "]") stack.pop();
  }

  // Close in reverse order
  while (stack.length > 0) {
    repaired += stack.pop();
  }

  return repaired;
}

function extractJson(raw: string): string {
  const cleaned = cleanJsonString(raw);

  // Try parsing directly first
  try {
    JSON.parse(cleaned);
    return cleaned;
  } catch {
    // Fallback: extract between first { and last }
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const extracted = cleaned.slice(firstBrace, lastBrace + 1);
      try {
        JSON.parse(extracted);
        return extracted;
      } catch {
        // Try repairing truncated JSON
      }
    }

    // Last resort: try to repair truncated JSON from first brace
    if (firstBrace !== -1) {
      const truncated = cleaned.slice(firstBrace);
      const repaired = repairTruncatedJson(truncated);
      try {
        JSON.parse(repaired);
        return repaired;
      } catch {
        // Repair failed, fall through to error
      }
    }

    throw new ParseError(`Could not extract JSON from response: ${cleaned.slice(0, 200)}...`, raw);
  }
}

/**
 * Filter out incomplete task/deliverable objects from truncated JSON.
 * Tasks must have at least identifier, day, and title. Deliverables must have name.
 */
function sanitizeTruncatedData(parsed: unknown): unknown {
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return parsed;
  }

  const obj = parsed as Record<string, unknown>;

  if (Array.isArray(obj.tasks)) {
    obj.tasks = obj.tasks.filter((task: unknown) => {
      if (task === null || typeof task !== "object") return false;
      const t = task as Record<string, unknown>;
      return (
        typeof t.identifier === "string" &&
        t.identifier.length > 0 &&
        typeof t.title === "string" &&
        t.title.length > 0 &&
        typeof t.day === "number"
      );
    });
  }

  if (Array.isArray(obj.deliverables)) {
    obj.deliverables = obj.deliverables.filter((d: unknown) => {
      if (d === null || typeof d !== "object") return false;
      const del = d as Record<string, unknown>;
      return typeof del.name === "string" && del.name.length > 0;
    });
  }

  // Filter incomplete research entries from truncated responses
  const researchArrayKeys = ["competitors", "heuristics", "personas", "references"];
  for (const key of researchArrayKeys) {
    if (Array.isArray(obj[key])) {
      obj[key] = (obj[key] as unknown[]).filter((entry: unknown) => {
        if (entry === null || typeof entry !== "object") return false;
        const e = entry as Record<string, unknown>;
        return (
          typeof e.title === "string" &&
          e.title.length > 0 &&
          typeof e.content === "string" &&
          e.content.length > 0
        );
      });
    }
  }

  return obj;
}

function parseAndValidate<T>(raw: string, schema: z.ZodType<T>): T {
  const jsonStr = extractJson(raw);

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (e) {
    throw new ParseError(
      `Invalid JSON: ${e instanceof Error ? e.message : String(e)}`,
      raw
    );
  }

  // Remove incomplete objects from truncated responses before validation
  parsed = sanitizeTruncatedData(parsed);

  const result = schema.safeParse(parsed);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new ParseError(`Validation failed: ${issues}`, raw);
  }

  return result.data;
}

// ---------------------------------------------------------------------------
// Zod schemas for each generation phase
// ---------------------------------------------------------------------------

const generatedPhaseSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  order: z.number(),
  color: z.string(),
  startDay: z.number(),
  endDay: z.number(),
});

const generatedScheduleDaySchema = z.object({
  day: z.number(),
  phase: z.string().min(1),
  morningBlock: z.string().min(1),
  afternoonBlock: z.string().min(1),
  deliverables: z.string(),
  totalHours: z.number(),
});

const structureOutputSchema = z.object({
  phases: z.array(generatedPhaseSchema).min(1),
  dailySchedule: z.array(generatedScheduleDaySchema).min(1),
  identifierPrefix: z.string().min(1),
});

const generatedTaskSchema = z.object({
  identifier: z.string().min(1),
  day: z.number(),
  phaseIndex: z.number(),
  title: z.string().min(1),
  deliverable: z.string().default(""),
  priority: z.enum(["urgent", "high", "medium"]).default("medium"),
  estimatedHours: z.number().default(2),
  tools: z.array(z.string()).default(["Figma"]),
  notes: z.string().default(""),
  description: z.string().default(""),
});

const generatedDeliverableSchema = z.object({
  name: z.string().min(1),
  category: z.string(),
  format: z.string().min(1),
  dayDue: z.number(),
  phaseIndex: z.number(),
  taskIdentifier: z.string().optional(),
});

const tasksOutputSchema = z.object({
  tasks: z.array(generatedTaskSchema).min(1),
  deliverables: z.array(generatedDeliverableSchema).min(0).default([]),
});

const generatedResearchEntrySchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  tags: z.array(z.string()).optional(),
});

const researchOutputSchema = z.object({
  competitors: z.array(generatedResearchEntrySchema).default([]),
  heuristics: z.array(generatedResearchEntrySchema).default([]),
  personas: z.array(generatedResearchEntrySchema).default([]),
  references: z.array(generatedResearchEntrySchema).default([]),
});

const phaseGeneratedTaskSchema = z.object({
  identifier: z.string().min(1),
  day: z.number(),
  title: z.string().min(1),
  deliverable: z.string().default(""),
  priority: z.enum(["urgent", "high", "medium"]).default("medium"),
  estimatedHours: z.number().default(2),
  tools: z.array(z.string()).default(["Figma"]),
  notes: z.string().default(""),
  description: z.string().default(""),
});

const phaseGeneratedDeliverableSchema = z.object({
  name: z.string().min(1),
  category: z.string(),
  format: z.string().min(1),
  dayDue: z.number(),
  taskIdentifier: z.string().optional(),
});

const phaseTasksOutputSchema = z.object({
  tasks: z.array(phaseGeneratedTaskSchema).min(1),
  deliverables: z.array(phaseGeneratedDeliverableSchema).min(0),
});

// ---------------------------------------------------------------------------
// Public parsers
// ---------------------------------------------------------------------------

export function parseStructureResponse(raw: string): StructureOutput {
  return parseAndValidate(raw, structureOutputSchema);
}

export function parseTasksResponse(raw: string): TasksOutput {
  return parseAndValidate(raw, tasksOutputSchema);
}

export function parseResearchResponse(raw: string): ResearchOutput {
  const result = parseAndValidate(raw, researchOutputSchema);

  const totalEntries =
    result.competitors.length +
    result.heuristics.length +
    result.personas.length +
    result.references.length;

  if (totalEntries === 0) {
    throw new ParseError(
      "Research response parsed but contained no entries in any category",
      raw
    );
  }

  return result;
}

export function parsePhaseTasksResponse(raw: string): PhaseTasksOutput {
  return parseAndValidate(raw, phaseTasksOutputSchema);
}
