import { ArrowRight, Zap } from 'lucide-react'

interface RoutingBadgeProps {
  routingPath: string
  confidence?: number
}

export function RoutingBadge({ routingPath, confidence }: RoutingBadgeProps) {
  const parts = routingPath.split(' → ')
  return (
    <div className="flex items-center gap-1 flex-wrap text-xs text-slate-500 mb-2">
      <Zap className="w-3 h-3 text-violet-500" />
      {parts.map((part, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className={
            i === 0 ? 'font-semibold text-violet-600' :
            i === 1 ? 'font-medium text-blue-600' :
            'font-medium text-slate-600'
          }>
            {part}
          </span>
          {i < parts.length - 1 && <ArrowRight className="w-3 h-3" />}
        </span>
      ))}
      {confidence !== undefined && (
        <span className="ml-1 text-slate-400">({Math.round(confidence * 100)}% match)</span>
      )}
    </div>
  )
}
