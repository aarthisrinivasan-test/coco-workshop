'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Plus, Check, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Agent, Department } from '@/types'

interface AgentCardProps {
  agent: Agent
  dept: Department
  isSaved?: boolean
  onSave?: (agentId: string) => void
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700 border-green-200',
  pilot: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  review: 'bg-slate-100 text-slate-600 border-slate-200',
}

export function AgentCard({ agent, dept, isSaved, onSave }: AgentCardProps) {
  return (
    <Card className={cn('border hover:shadow-md transition-shadow', dept.borderColor)}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={cn('text-xs font-medium px-1.5 py-0.5 rounded border', dept.color, dept.bgColor, dept.borderColor)}>
                {dept.name}
              </span>
              <span className={cn('text-xs px-1.5 py-0.5 rounded border', STATUS_COLORS[agent.status])}>
                {agent.status}
              </span>
            </div>
            <h3 className="font-semibold text-slate-900">{agent.name}</h3>
          </div>
          <Button
            size="sm"
            variant={isSaved ? 'secondary' : 'default'}
            className={isSaved ? '' : 'bg-violet-600 hover:bg-violet-700'}
            onClick={() => onSave?.(agent.id)}
          >
            {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
            <span className="ml-1 text-xs">{isSaved ? 'Added' : 'Add'}</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-slate-600 leading-snug">{agent.description}</p>
        <div className="flex flex-wrap gap-1">
          {agent.capabilities.map(cap => (
            <Badge key={cap} variant="secondary" className="text-xs font-normal">
              {cap}
            </Badge>
          ))}
        </div>
        <Link
          href={`/marketplace/${agent.departmentSlug}/${agent.slug}`}
          className="flex items-center gap-1 text-xs text-violet-600 hover:text-violet-800"
        >
          View details <ExternalLink className="w-3 h-3" />
        </Link>
      </CardContent>
    </Card>
  )
}
