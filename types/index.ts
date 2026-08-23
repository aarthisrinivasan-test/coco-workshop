export type AgentStatus = 'active' | 'pilot' | 'review'

export interface Department {
  id: string
  name: string
  slug: string
  description: string
  color: string
  bgColor: string
  borderColor: string
  icon: string
}

export interface Agent {
  id: string
  departmentId: string
  departmentSlug: string
  name: string
  slug: string
  description: string
  capabilities: string[]
  status: AgentStatus
  systemPrompt: string
}

export interface AgentRun {
  id: string
  userId: string
  agentId: string
  sessionId: string
  userPrompt: string
  response: string
  routingPath: string
  tokensInput: number
  tokensOutput: number
  costUsd: number
  durationMs: number
  createdAt: string
  agent?: Agent
}

export interface NovaSession {
  id: string
  userId: string
  title: string
  createdAt: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  routingPath?: string
  agentSlug?: string
  departmentSlug?: string
  createdAt: Date
}

export interface RoutingResult {
  department: string
  agent: string
  confidence: number
}
