// Cost calculation utilities for AI generation usage tracking.
// No "use node" — safe to import from mutations.

export const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  "claude-haiku": { input: 1.0, output: 5.0 }, // USD per 1M tokens
  "claude-sonnet-4": { input: 3.0, output: 15.0 },
  "gpt-4o": { input: 2.5, output: 10.0 },
  "gpt-4o-mini": { input: 0.15, output: 0.6 },
};

/**
 * Calculate the USD cost for a single LLM call given token counts.
 * Returns 0 if model is not recognized.
 */
export function calculateCost(
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const rates = MODEL_PRICING[model];
  if (!rates) return 0;
  return (
    (inputTokens / 1_000_000) * rates.input +
    (outputTokens / 1_000_000) * rates.output
  );
}
