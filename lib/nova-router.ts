import { anthropic, MODEL } from './anthropic'
import { NOVA_ROUTER_PROMPT } from './agents/prompts/nova'
import { SALES_AGENT_PROMPTS } from './agents/prompts/sales'
import { HR_AGENT_PROMPTS } from './agents/prompts/hr'
import { FINANCE_AGENT_PROMPTS } from './agents/prompts/finance'
import { DTS_AGENT_PROMPTS } from './agents/prompts/dts'
import type { RoutingResult } from '@/types'

const ALL_PROMPTS: Record<string, Record<string, string>> = {
  sales: SALES_AGENT_PROMPTS,
  hr: HR_AGENT_PROMPTS,
  finance: FINANCE_AGENT_PROMPTS,
  dts: DTS_AGENT_PROMPTS,
}

export async function classifyIntent(query: string): Promise<RoutingResult> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 200,
    system: NOVA_ROUTER_PROMPT,
    messages: [{ role: 'user', content: query }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''

  try {
    // Extract JSON from response (may have surrounding text)
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) throw new Error('No JSON found')
    const parsed = JSON.parse(match[0])
    return {
      department: parsed.department || 'sales',
      agent: parsed.agent || 'sales-forecast',
      confidence: parsed.confidence ?? 0.5,
    }
  } catch {
    return { department: 'sales', agent: 'sales-forecast', confidence: 0.4 }
  }
}

export function getAgentSystemPrompt(dept: string, agent: string): string {
  return ALL_PROMPTS[dept]?.[agent] ?? `You are Nova's ${agent} specialist for ${dept}.`
}

export function buildRoutingPath(dept: string, agent: string): string {
  const deptName = `Nova.${dept.charAt(0).toUpperCase() + dept.slice(1)}`
  return `Nova → ${deptName} → ${agent}`
}
