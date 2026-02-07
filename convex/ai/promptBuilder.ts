import type { ProjectInput, GeneratedPhase } from "./types";

// ---------------------------------------------------------------------------
// Shared system prompt
// ---------------------------------------------------------------------------

const SYSTEM_PROMPT = `You are ProductBrainBox AI — a sprint plan generator for product designers.

You generate structured, detailed design sprint plans. Your output is always valid JSON matching the exact schema provided. No markdown, no commentary, no explanation — just the JSON object.

Rules:
1. Every task must be specific to the project described. Never use generic placeholder text.
2. Task titles should describe the actual design work. Example: "Design crew detail page with 6 config tabs" not "Design detail page".
3. Deliverable names must be concrete. Example: "Crew List Page (card + table toggle)" not "List Page".
4. Estimated hours must be realistic for a solo designer. Full day = 7-8 hours.
5. Tools should be real tools a product designer would use (Figma, FigJam, Google Docs, etc.).
6. Notes should contain actionable guidance, not filler. Example: "Include all button states: default, hover, active, disabled, loading" not "Design the buttons".
7. Task descriptions are the "how to actually do this" guide. Every task description must include: (a) a 2-3 sentence overview, (b) a specific checklist of what to include, (c) acceptance criteria for how you know it's done, (d) 2-3 real product references or patterns to follow, (e) common mistakes to avoid. Write descriptions in markdown format. The description should be detailed enough that a designer can start working without asking a single question.
8. Phase names should reflect the actual design work, not generic project management labels.
9. Competitors must be real companies/products relevant to the project domain. Never invent fake competitors.
10. Personas must be realistic for the described target audience with specific goals, pain points, and tech comfort levels.
11. Daily schedule blocks should describe specific activities for morning (9am-12pm) and afternoon (1pm-5pm), matching the tasks assigned to that day.
12. Priorities use this scale: P0 = urgent (must-do), P1 = high (should-do), P2 = medium (nice-to-have).
13. The identifier prefix should be derived from the project name. Example: "AutoCrew" -> "AC", "Monzo Savings" -> "MS", "FitTrack App" -> "FT".

Output quality bar: The generated plan should be detailed enough that a designer could start working from it immediately with no further clarification needed.`;

// ---------------------------------------------------------------------------
// Prompt builders
// ---------------------------------------------------------------------------

function formatOptional(label: string, value: string | undefined | null): string {
  if (!value || value.trim() === "") return "";
  return `- ${label}: ${value}\n`;
}

function formatArrayOptional(label: string, values: string[] | undefined | null): string {
  if (!values || values.length === 0) return "";
  return `- ${label}: ${values.join(", ")}\n`;
}

export function buildStructurePrompt(input: ProjectInput): {
  system: string;
  user: string;
} {
  const user = `Generate the sprint structure for this design project.

PROJECT DETAILS:
- Name: ${input.projectName}
- Description: ${input.projectDescription}
- Sprint Duration: ${input.sprintDuration} days
${formatOptional("Project Type", input.projectType)}${formatArrayOptional("Focus Areas", input.focusAreas)}${formatOptional("Target Audience", input.targetAudience)}${formatOptional("Known Competitors", input.knownCompetitors)}
Generate a JSON object with this exact schema:

{
  "phases": [
    {
      "name": "Phase Name",
      "description": "What this phase covers in 1-2 sentences",
      "order": 1,
      "color": "#hex",
      "startDay": 1,
      "endDay": 1
    }
  ],
  "dailySchedule": [
    {
      "day": 1,
      "phase": "Phase Name (must match a phase name above)",
      "morningBlock": "Specific activities for 9am-12pm. 2-3 sentences describing the actual work.",
      "afternoonBlock": "Specific activities for 1pm-5pm. 2-3 sentences describing the actual work.",
      "deliverables": "Comma-separated list of deliverables due end of day",
      "totalHours": 8
    }
  ],
  "identifierPrefix": "XX"
}

RULES:
- Number of phases should match the sprint duration. For a 14-day sprint, aim for 10-14 phases. For 7 days, aim for 5-7. For 21 days, aim for 14-18.
- Each phase spans 1-2 days. Only the most complex phases span 2 days.
- Phase colors should be visually distinct. Use this palette and cycle: #3B82F6, #8B5CF6, #EC4899, #F59E0B, #10B981, #06B6D4, #EF4444, #6366F1, #14B8A6, #F97316.
- Daily schedule must have exactly ${input.sprintDuration} entries, one per day.
- Total hours per day should be 7-8.5 hours (realistic workday).
- The identifierPrefix should be 2-3 uppercase letters derived from the project name.
- Phase 1 should always be research/audit. The last phase should always be final delivery/QA.

Respond with ONLY the JSON object. No markdown. No code fences. No explanation.`;

  return { system: SYSTEM_PROMPT, user };
}

export function buildTasksPrompt(
  input: ProjectInput,
  phases: GeneratedPhase[],
  identifierPrefix: string
): {
  system: string;
  user: string;
} {
  const phasesJson = JSON.stringify(phases, null, 2);

  const user = `Generate all tasks and deliverables for this design sprint.

PROJECT DETAILS:
- Name: ${input.projectName}
- Description: ${input.projectDescription}
- Sprint Duration: ${input.sprintDuration} days
${formatOptional("Project Type", input.projectType)}${formatArrayOptional("Focus Areas", input.focusAreas)}${formatOptional("Target Audience", input.targetAudience)}- Identifier Prefix: ${identifierPrefix}

PHASES (already generated):
${phasesJson}

Generate a JSON object with this exact schema:

{
  "tasks": [
    {
      "identifier": "${identifierPrefix}-001",
      "day": 1,
      "phaseIndex": 0,
      "title": "Specific task title describing the design work",
      "description": "Full markdown description (see DESCRIPTION FORMAT below)",
      "deliverable": "Concrete deliverable name with format detail",
      "priority": "urgent" | "high" | "medium",
      "estimatedHours": 3,
      "tools": ["Figma", "FigJam"],
      "notes": "Actionable notes with specific guidance"
    }
  ],
  "deliverables": [
    {
      "name": "Deliverable Name (with specifics)",
      "category": "Category name matching the phase theme",
      "format": "Tool or file format (e.g. Figma, Google Docs, PDF)",
      "dayDue": 1,
      "phaseIndex": 0
    }
  ]
}

DESCRIPTION FORMAT:
Every task description must follow this structure in markdown:

[2-3 sentence overview of what this task involves and why it matters]

## What to include
- [Specific item 1 with detail]
- [Specific item 2 with detail]
- [Specific item 3 with detail]
- [More items as needed — be thorough]

## Acceptance criteria
- [How you know this task is done — measurable, specific]
- [Quality bar to hit]
- [Specific checks to pass]

## References
- [Real product/site 1]: [what to study from it]
- [Real product/site 2]: [what to study from it]
- [Real product/site 3]: [what to study from it]

## Watch out for
- [Common mistake 1 to avoid]
- [Common mistake 2 to avoid]

DESCRIPTION RULES:
- Descriptions must be specific to the project. A description for "Design analytics dashboard" for a fitness app should mention heart rate charts and workout metrics — not generic "data visualization".
- "What to include" should list the actual UI elements, content sections, or design artifacts. Be exhaustive. A designer should not need to guess what belongs on the screen.
- "Acceptance criteria" should be binary (done or not done). Not vague like "looks good" — specific like "All 6 chart types have hover states showing exact values".
- "References" must be real products, real websites, real design systems. Never invent fake references.
- "Watch out for" should list mistakes that are common for this type of task. Things a junior designer would miss but a senior would catch.
- Keep descriptions between 150-300 words. Detailed but not bloated.

TASK RULES:
- Generate 3-5 tasks per day. For a ${input.sprintDuration}-day sprint, that is ${input.sprintDuration * 3}-${input.sprintDuration * 5} tasks total.
- Identifiers must be sequential: ${identifierPrefix}-001, ${identifierPrefix}-002, etc.
- Each task must belong to a phase (phaseIndex maps to the PHASES array).
- Task day must fall within the phase's startDay-endDay range.
- Priority distribution: roughly 40% urgent, 35% high, 25% medium. No task is "low" or "none" in a sprint.
- Estimated hours per task: 1-4 hours. No single task exceeds 4 hours. If a task would take more, split it.
- Deliverables should cover every major output of the sprint. Aim for 3-5 deliverables per phase.
- Deliverable categories should match the theme of their phase (Research, Brand, Design System, Website, Product UI, Prototyping, Handoff, Comms, Final QA, etc.).
- Tools must be real: Figma, FigJam, Google Docs, Google Sheets, Notion, Loom, Figma Prototyping, Figma Dev Mode, Illustrator, Stark, etc.
- Tasks must be specific to the project. "Design the [specific screen name] with [specific elements]" — not generic descriptions.
- Notes must contain actionable detail. What to include, what to reference, what patterns to follow.

Respond with ONLY the JSON object. No markdown. No code fences. No explanation.`;

  return { system: SYSTEM_PROMPT, user };
}

export function buildPhaseTasksPrompt(
  input: ProjectInput,
  allPhases: GeneratedPhase[],
  targetPhase: GeneratedPhase,
  targetPhaseIndex: number,
  identifierPrefix: string,
  taskCounter: number,
  previousPhaseSummaries: string[],
): { system: string; user: string } {
  const phasesJson = JSON.stringify(allPhases, null, 2);
  const startingIdentifier = taskCounter + 1;
  const startId = `${identifierPrefix}-${String(startingIdentifier).padStart(3, "0")}`;

  let previousPhasesSection = "";
  if (previousPhaseSummaries.length > 0) {
    previousPhasesSection = `
PREVIOUSLY GENERATED PHASES:
${previousPhaseSummaries.join("\n")}

Use the above as context for continuity. Tasks in this phase should build on prior work where relevant.
`;
  }

  const user = `Generate tasks and deliverables for a SINGLE PHASE of this design sprint.

PROJECT DETAILS:
- Name: ${input.projectName}
- Description: ${input.projectDescription}
- Sprint Duration: ${input.sprintDuration} days
${formatOptional("Project Type", input.projectType)}${formatArrayOptional("Focus Areas", input.focusAreas)}${formatOptional("Target Audience", input.targetAudience)}- Identifier Prefix: ${identifierPrefix}

FULL SPRINT STRUCTURE (all phases, for context):
${phasesJson}
${previousPhasesSection}
TARGET PHASE (generate tasks for this phase ONLY):
- Phase ${targetPhaseIndex + 1} of ${allPhases.length}: "${targetPhase.name}"
- Description: ${targetPhase.description}
- Days: ${targetPhase.startDay}-${targetPhase.endDay}
- Starting identifier number: ${startId}

Generate a JSON object with this exact schema:

{
  "tasks": [
    {
      "identifier": "${startId}",
      "day": ${targetPhase.startDay},
      "phaseIndex": ${targetPhaseIndex},
      "title": "Specific task title describing the design work",
      "description": "Full markdown description (see DESCRIPTION FORMAT below)",
      "deliverable": "Concrete deliverable name with format detail",
      "priority": "urgent" | "high" | "medium",
      "estimatedHours": 3,
      "tools": ["Figma", "FigJam"],
      "notes": "Actionable notes with specific guidance"
    }
  ],
  "deliverables": [
    {
      "name": "Deliverable Name (with specifics)",
      "category": "Category name matching the phase theme",
      "format": "Tool or file format (e.g. Figma, Google Docs, PDF)",
      "dayDue": ${targetPhase.startDay}
    }
  ]
}

DESCRIPTION FORMAT:
Every task description must follow this structure in markdown:

[2-3 sentence overview of what this task involves and why it matters]

## What to include
- [Specific item 1 with detail]
- [Specific item 2 with detail]
- [Specific item 3 with detail]
- [More items as needed — be thorough]

## Acceptance criteria
- [How you know this task is done — measurable, specific]
- [Quality bar to hit]
- [Specific checks to pass]

## References
- [Real product/site 1]: [what to study from it]
- [Real product/site 2]: [what to study from it]
- [Real product/site 3]: [what to study from it]

## Watch out for
- [Common mistake 1 to avoid]
- [Common mistake 2 to avoid]

DESCRIPTION RULES:
- Descriptions must be specific to the project. A description for "Design analytics dashboard" for a fitness app should mention heart rate charts and workout metrics — not generic "data visualization".
- "What to include" should list the actual UI elements, content sections, or design artifacts. Be exhaustive. A designer should not need to guess what belongs on the screen.
- "Acceptance criteria" should be binary (done or not done). Not vague like "looks good" — specific like "All 6 chart types have hover states showing exact values".
- "References" must be real products, real websites, real design systems. Never invent fake references.
- "Watch out for" should list mistakes that are common for this type of task. Things a junior designer would miss but a senior would catch.
- Keep descriptions between 150-300 words. Detailed but not bloated.

TASK RULES:
- Generate 3-6 tasks for this phase. Every task must be specific to "${targetPhase.name}".
- Identifiers must be sequential starting from ${startId}.
- Task day must fall within ${targetPhase.startDay}-${targetPhase.endDay} (the target phase's day range).
- Priority distribution: roughly 40% urgent, 35% high, 25% medium. No task is "low" or "none" in a sprint.
- Estimated hours per task: 1-4 hours. No single task exceeds 4 hours. If a task would take more, split it.
- Deliverables should cover every major output of this phase. Aim for 2-4 deliverables.
- Deliverable categories should match the theme of "${targetPhase.name}".
- Tools must be real: Figma, FigJam, Google Docs, Google Sheets, Notion, Loom, Figma Prototyping, Figma Dev Mode, Illustrator, Stark, etc.
- Tasks must be specific to the project. "Design the [specific screen name] with [specific elements]" — not generic descriptions.
- Notes must contain actionable detail. What to include, what to reference, what patterns to follow.

Respond with ONLY the JSON object. No markdown. No code fences. No explanation.`;

  return { system: SYSTEM_PROMPT, user };
}

export function buildResearchPrompt(
  input: ProjectInput,
  phasesSummary: string
): {
  system: string;
  user: string;
} {
  const user = `Generate a comprehensive research brief for this design project. This research will be the designer's primary reference guide throughout the sprint — it needs to be detailed, actionable, and written in markdown.

PROJECT DETAILS:
- Name: ${input.projectName}
- Description: ${input.projectDescription}
${formatOptional("Project Type", input.projectType)}${formatOptional("Target Audience", input.targetAudience)}${formatOptional("Known Competitors", input.knownCompetitors)}
PHASES AND TASKS SUMMARY:
${phasesSummary}

Generate a JSON object with this exact schema:

{
  "competitors": [
    {
      "title": "Real Company/Product Name",
      "content": "DETAILED markdown analysis (see COMPETITOR FORMAT below)",
      "tags": ["tag1", "tag2", "tag3"]
    }
  ],
  "heuristics": [
    {
      "title": "Heuristic Name",
      "content": "DETAILED markdown evaluation guide (see HEURISTIC FORMAT below)"
    }
  ],
  "personas": [
    {
      "title": "Persona Name — Role Title",
      "content": "DETAILED markdown persona profile (see PERSONA FORMAT below)",
      "tags": ["tag1", "tag2"]
    }
  ],
  "references": [
    {
      "title": "Tool or Inspiration Name",
      "content": "DETAILED markdown reference guide (see REFERENCE FORMAT below)",
      "tags": ["category"]
    }
  ]
}

COMPETITOR FORMAT (300-500 words each, use markdown):
Each competitor entry MUST follow this structure:

## Overview
[What the company/product does, their target market, positioning, and how they relate to this project. 2-3 sentences.]

## UX Analysis
- **Onboarding:** [How they handle first-time setup, time-to-value, friction points]
- **Core Experience:** [Dashboard layout, navigation patterns, key interactions, information architecture]
- **Key Features:** [2-3 standout features and how they're designed]
- **Mobile/Responsive:** [How the experience translates across devices]

## Strengths
- [Specific strength 1 with detail]
- [Specific strength 2 with detail]
- [Specific strength 3 with detail]

## Weaknesses
- [Specific weakness/gap 1 — opportunity for this project]
- [Specific weakness/gap 2 — opportunity for this project]
- [Specific weakness/gap 3 — opportunity for this project]

## Key Takeaways for This Project
- [Actionable design recommendation 1]
- [Actionable design recommendation 2]
- [Actionable design recommendation 3]

HEURISTIC FORMAT (150-300 words each, use markdown):

## Definition
[What this heuristic means in practice — 1-2 sentences in plain language]

## Checklist
- [ ] [Specific question to evaluate, e.g. "Does the system provide feedback within 1 second of user action?"]
- [ ] [Another specific evaluation question]
- [ ] [Another specific evaluation question]
- [ ] [Another specific evaluation question]
- [ ] [Another specific evaluation question]

## Common Violations
- **[Violation pattern]:** [Brief explanation of how this typically manifests]
- **[Violation pattern]:** [Brief explanation]

## Project-Specific Considerations
[How this heuristic specifically applies to ${input.projectName}. What to watch for given the project type and audience. 2-3 sentences.]

PERSONA FORMAT (200-400 words each, use markdown):

## Profile
- **Name:** [Realistic first name]
- **Age:** [Range, e.g. 28-35]
- **Role:** [Job title]
- **Company:** [Type and size, e.g. "Series A SaaS startup, 30-50 employees"]
- **Location:** [Region/context]

## Goals & Motivations
- [Primary goal — what they're trying to achieve with a product like this]
- [Secondary goal]
- [What drives their decisions]

## Pain Points & Frustrations
- [Current problem 1 with existing solutions]
- [Current problem 2]
- [Emotional frustration — how the problem makes them feel]

## Behaviors & Workflow
- [How they currently work — tools, habits, daily routine]
- [How they discover and evaluate new tools]
- [Key workflow they need support for]

## Design Implications
- **Prioritize:** [What the UI must optimize for this persona]
- **Avoid:** [What would turn this persona away]
- **Key screen:** [Which part of the product matters most to them]

REFERENCE FORMAT (50-150 words each, use markdown):
[What the tool/resource is and why it's relevant to this project specifically. Include what features or patterns to study and how to apply the learnings. Be specific — not "good for design" but "study their card-based dashboard layout for inspiration on the analytics overview screen".]

RULES:
- Competitors: Generate 5-8 real competitors. These MUST be actual companies/products. Use known competitors from user input if provided, and supplement with more. NEVER invent fake companies.
- Heuristics: Include all 10 Nielsen heuristics plus 1-2 project-specific heuristics (12 total). Adapt all checklist items to the specific project type.
- Personas: Generate 3-5 personas based on target audience. If user provided audience info, use it. If not, infer from the project description.
- References: Generate 15-25 references. Include: design tools, icon libraries, real product inspiration, analytics tools, typography, copy/UX writing references, prototyping tools, handoff tools, research resources (NN/g, Baymard, etc.).
- Tags should be useful for filtering: "design-tool", "inspiration", "icons", "typography", "analytics", "onboarding", "research", "copy", "prototyping", "handoff", "dashboard", "mobile", "ai-features".
- ALL content fields must use markdown formatting with headings, lists, bold, etc. as shown in the formats above.
- Content must be specific to this project. Generic analysis is not acceptable.

Respond with ONLY the JSON object. No markdown wrapping. No code fences. No explanation.`;

  return { system: SYSTEM_PROMPT, user };
}
