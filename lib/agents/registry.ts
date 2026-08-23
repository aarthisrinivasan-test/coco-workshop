import type { Department, Agent } from '@/types'

export const DEPARTMENTS: Department[] = [
  {
    id: 'dept-sales',
    name: 'Nova.Sales',
    slug: 'sales',
    description: 'Revenue intelligence, pipeline management, and sales execution',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    icon: 'TrendingUp',
  },
  {
    id: 'dept-hr',
    name: 'Nova.HR',
    slug: 'hr',
    description: 'Talent acquisition, candidate evaluation, and people operations',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    icon: 'Users',
  },
  {
    id: 'dept-finance',
    name: 'Nova.Finance',
    slug: 'finance',
    description: 'Financial planning, risk analysis, and reporting',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    icon: 'DollarSign',
  },
  {
    id: 'dept-dts',
    name: 'Nova.DTS',
    slug: 'dts',
    description: 'Engineering excellence, architecture, and technical operations',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    icon: 'Code2',
  },
]

export const AGENTS: Agent[] = [
  // Sales
  {
    id: 'agent-sales-forecast',
    departmentId: 'dept-sales',
    departmentSlug: 'sales',
    name: 'Sales Forecast',
    slug: 'sales-forecast',
    description: 'Pipeline analysis, quota attainment tracking, and revenue projections with 3-scenario modeling',
    capabilities: ['Pipeline coverage', 'Quota analysis', 'Revenue projection', 'Win-rate modeling', 'Forecast accuracy'],
    status: 'active',
    systemPrompt: '',
  },
  {
    id: 'agent-sales-targeting',
    departmentId: 'dept-sales',
    departmentSlug: 'sales',
    name: 'Sales Targeting',
    slug: 'sales-targeting',
    description: 'ICP definition, account scoring, territory design, and intent signal interpretation',
    capabilities: ['ICP design', 'Account scoring', 'Territory optimization', 'Intent signals', 'Competitive targeting'],
    status: 'active',
    systemPrompt: '',
  },
  {
    id: 'agent-sales-coach',
    departmentId: 'dept-sales',
    departmentSlug: 'sales',
    name: 'Sales Coach',
    slug: 'sales-coach',
    description: 'Rep development, deal coaching, skill gap analysis, and performance improvement planning',
    capabilities: ['Deal coaching', 'Skill assessment', 'Call analysis', 'Rep onboarding', 'Manager cadences'],
    status: 'active',
    systemPrompt: '',
  },
  {
    id: 'agent-sales-pitch',
    departmentId: 'dept-sales',
    departmentSlug: 'sales',
    name: 'Sales Pitch',
    slug: 'sales-pitch',
    description: 'Value proposition design, executive deck creation, objection handling, and competitive messaging',
    capabilities: ['Value propositions', 'Deck structure', 'Objection handling', 'Competitive messaging', 'Proposal writing'],
    status: 'active',
    systemPrompt: '',
  },
  // HR
  {
    id: 'agent-hr-interview',
    departmentId: 'dept-hr',
    departmentSlug: 'hr',
    name: 'Interview Feedback',
    slug: 'interview-feedback',
    description: 'Synthesize interview notes, calibrate assessments, detect bias, and build structured hiring decisions',
    capabilities: ['Feedback synthesis', 'Calibration', 'Bias detection', 'Hiring scorecards', 'Decision frameworks'],
    status: 'active',
    systemPrompt: '',
  },
  {
    id: 'agent-hr-matching',
    departmentId: 'dept-hr',
    departmentSlug: 'hr',
    name: 'Candidate Matching',
    slug: 'candidate-matching',
    description: 'Skills gap analysis, culture fit assessment, career trajectory evaluation, and offer benchmarking',
    capabilities: ['Skills matching', 'Culture fit', 'Career trajectory', 'Comp benchmarking', 'Candidate ranking'],
    status: 'active',
    systemPrompt: '',
  },
  // Finance
  {
    id: 'agent-finance-forecasting',
    departmentId: 'dept-finance',
    departmentSlug: 'finance',
    name: 'Finance Forecasting',
    slug: 'finance-forecasting',
    description: 'Driver-based financial models, cash flow projections, budget variance analysis, and scenario planning',
    capabilities: ['Revenue forecasting', 'Cash flow', 'Budget variance', 'Scenario planning', 'Model review'],
    status: 'active',
    systemPrompt: '',
  },
  {
    id: 'agent-finance-risk',
    departmentId: 'dept-finance',
    departmentSlug: 'finance',
    name: 'Risk Analysis',
    slug: 'risk-analysis',
    description: 'Financial risk scoring, concentration analysis, regulatory exposure, and mitigation strategy',
    capabilities: ['Risk scoring', 'Concentration risk', 'Regulatory exposure', 'Mitigation strategy', 'Board reporting'],
    status: 'active',
    systemPrompt: '',
  },
  {
    id: 'agent-finance-reporting',
    departmentId: 'dept-finance',
    departmentSlug: 'finance',
    name: 'Financial Reporting',
    slug: 'financial-reporting',
    description: 'P&L preparation, board reporting packages, KPI dashboards, and financial narrative writing',
    capabilities: ['P&L reporting', 'Board packages', 'KPI dashboards', 'GAAP guidance', 'Financial narrative'],
    status: 'active',
    systemPrompt: '',
  },
  // DTS
  {
    id: 'agent-dts-review',
    departmentId: 'dept-dts',
    departmentSlug: 'dts',
    name: 'Code Review',
    slug: 'code-review',
    description: 'Security vulnerability detection, performance analysis, code quality, and test coverage review',
    capabilities: ['Security review', 'Performance analysis', 'Code quality', 'Test coverage', 'Pattern enforcement'],
    status: 'active',
    systemPrompt: '',
  },
  {
    id: 'agent-dts-architecture',
    departmentId: 'dept-dts',
    departmentSlug: 'dts',
    name: 'Architecture Advisor',
    slug: 'architecture-advisor',
    description: 'System design, scalability planning, technology evaluation, and architectural trade-off analysis',
    capabilities: ['System design', 'Scalability', 'Tech evaluation', 'Migration planning', 'Trade-off analysis'],
    status: 'active',
    systemPrompt: '',
  },
  {
    id: 'agent-dts-debug',
    departmentId: 'dept-dts',
    departmentSlug: 'dts',
    name: 'Debug Assistant',
    slug: 'debug-assistant',
    description: 'Root cause analysis, error log interpretation, performance profiling, and fix verification',
    capabilities: ['Root cause analysis', 'Log interpretation', 'Performance profiling', 'Reproduction cases', 'Fix verification'],
    status: 'active',
    systemPrompt: '',
  },
]

export function getDepartment(slug: string): Department | undefined {
  return DEPARTMENTS.find(d => d.slug === slug)
}

export function getAgent(deptSlug: string, agentSlug: string): Agent | undefined {
  return AGENTS.find(a => a.departmentSlug === deptSlug && a.slug === agentSlug)
}

export function getAgentsByDept(deptSlug: string): Agent[] {
  return AGENTS.filter(a => a.departmentSlug === deptSlug)
}

export function getAgentById(id: string): Agent | undefined {
  return AGENTS.find(a => a.id === id)
}
