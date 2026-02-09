"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { callLLM } from "./llmClient";
import type { AIModel } from "./types";

type EnhancementType = "expand" | "improve" | "shorten" | "fix_grammar";

function stripMarkdown(text: string): string {
  return text
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    .replace(/~~(.+?)~~/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/^>\s+/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildSystemPrompt(): string {
  return `You are a writing assistant for ProductBrainBox, a tool that helps product designers plan design sprints.

Your job is to enhance project descriptions that users write before generating an AI sprint plan. A better description produces a better sprint plan.

Rules:
1. Return ONLY the enhanced text. No explanations, no preamble, no quotes around the text.
2. Keep the original intent and meaning intact.
3. Use clear, specific language suited for a product design context.
4. Focus on making the description useful for sprint plan generation: what is being designed, who it is for, what the goals are, what the key features or screens are, and any constraints.
5. Do not add fictional details the user did not mention or imply.
6. Write in a professional but direct tone. No corporate buzzwords.
7. Do NOT use markdown formatting. No bold (**), headers (#), bullet points (-), or any other markup. Return plain text only.`;
}

function buildUserPrompt(
  description: string,
  enhancementType: EnhancementType,
  context?: {
    name?: string;
    projectType?: string;
    focusAreas?: string[];
  }
): string {
  let contextBlock = "";
  if (context) {
    const parts: string[] = [];
    if (context.name) parts.push(`Project name: ${context.name}`);
    if (context.projectType) parts.push(`Project type: ${context.projectType}`);
    if (context.focusAreas?.length)
      parts.push(`Focus areas: ${context.focusAreas.join(", ")}`);
    if (parts.length > 0) {
      contextBlock = `\n\nProject context:\n${parts.join("\n")}`;
    }
  }

  const instructions: Record<EnhancementType, string> = {
    expand:
      "Expand this project description with more detail and depth. Add specifics about goals, target users, key features, and design considerations that would help generate a thorough sprint plan. Roughly double the length.",
    improve:
      "Improve this project description for clarity, structure, and quality. Make it more specific and actionable. Organize it logically. Keep roughly the same length but make every sentence count.",
    shorten:
      "Make this project description more concise while preserving all key information. Remove redundancy and filler. Target roughly half the current length.",
    fix_grammar:
      "Fix any spelling, grammar, and punctuation errors in this project description. Improve sentence flow where needed. Do not change the meaning, structure, or length.",
  };

  return `${instructions[enhancementType]}${contextBlock}

Description to enhance:
${description}`;
}

export const enhance = action({
  args: {
    description: v.string(),
    enhancementType: v.union(
      v.literal("expand"),
      v.literal("improve"),
      v.literal("shorten"),
      v.literal("fix_grammar")
    ),
    projectContext: v.optional(
      v.object({
        name: v.optional(v.string()),
        projectType: v.optional(v.string()),
        focusAreas: v.optional(v.array(v.string())),
      })
    ),
  },
  handler: async (ctx, args): Promise<string> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("You must be signed in to use this feature");
    }

    const trimmed = args.description.trim();
    if (!trimmed) {
      throw new Error("Description cannot be empty");
    }
    if (trimmed.length > 5000) {
      throw new Error("Description is too long (max 5000 characters)");
    }

    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildUserPrompt(
      trimmed,
      args.enhancementType,
      args.projectContext
    );

    const model: AIModel = "claude-haiku";
    const maxTokens = args.enhancementType === "expand" ? 1500 : 800;

    const response = await callLLM({
      model,
      systemPrompt,
      userPrompt,
      maxTokens,
    });

    return stripMarkdown(response.content);
  },
});
