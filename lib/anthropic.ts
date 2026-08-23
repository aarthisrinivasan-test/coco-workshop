import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export const MODEL = 'claude-sonnet-4-6'

// Cost per 1M tokens (claude-sonnet-4-6)
const COST_INPUT_PER_M = 3.0
const COST_OUTPUT_PER_M = 15.0

export function estimateCost(inputTokens: number, outputTokens: number): number {
  return (inputTokens / 1_000_000) * COST_INPUT_PER_M +
         (outputTokens / 1_000_000) * COST_OUTPUT_PER_M
}
