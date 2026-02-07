"use node";

import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import type { LLMRequest, LLMResponse } from "./types";
import { getProvider, getModelId } from "./types";

function getAnthropicClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY environment variable is not set. " +
        "Add it via `npx convex env set ANTHROPIC_API_KEY <key>`."
    );
  }
  return new Anthropic({ apiKey, timeout: 120_000 });
}

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY environment variable is not set. " +
        "Add it via `npx convex env set OPENAI_API_KEY <key>`."
    );
  }
  return new OpenAI({ apiKey, timeout: 120_000 });
}

async function callAnthropic(
  request: LLMRequest
): Promise<LLMResponse> {
  const client = getAnthropicClient();
  const modelId = getModelId(request.model);

  const response = await client.messages.create({
    model: modelId,
    max_tokens: request.maxTokens,
    system: request.systemPrompt,
    messages: [{ role: "user", content: request.userPrompt }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text content in Anthropic response");
  }

  return {
    content: textBlock.text,
    finishReason: response.stop_reason === "max_tokens" ? "max_tokens" : "end_turn",
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    },
  };
}

async function callOpenAI(
  request: LLMRequest
): Promise<LLMResponse> {
  const client = getOpenAIClient();
  const modelId = getModelId(request.model);

  const response = await client.chat.completions.create({
    model: modelId,
    max_tokens: request.maxTokens,
    messages: [
      { role: "system", content: request.systemPrompt },
      { role: "user", content: request.userPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No content in OpenAI response");
  }

  const finishReason = response.choices[0]?.finish_reason;

  return {
    content,
    finishReason: finishReason === "length" ? "length" : "stop",
    usage: {
      inputTokens: response.usage?.prompt_tokens ?? 0,
      outputTokens: response.usage?.completion_tokens ?? 0,
    },
  };
}

export async function callLLM(request: LLMRequest): Promise<LLMResponse> {
  const provider = getProvider(request.model);

  if (provider === "anthropic") {
    return callAnthropic(request);
  }
  return callOpenAI(request);
}
