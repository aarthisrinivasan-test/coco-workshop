'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, ChevronDown, Sparkles } from 'lucide-react'
import { DEPARTMENTS, AGENTS } from '@/lib/agents/registry'
import { DeptIcon } from './DeptIcon'
import { cn } from '@/lib/utils'

export function HierarchyTree() {
  const pathname = usePathname()
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    sales: true, hr: true, finance: true, dts: true,
  })

  function toggleDept(slug: string) {
    setExpanded(prev => ({ ...prev, [slug]: !prev[slug] }))
  }

  return (
    <div className="space-y-1 p-2">
      {/* Nova root */}
      <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-gradient-to-r from-violet-50 to-blue-50 border border-violet-100 mb-3">
        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="text-sm font-bold text-violet-700">Nova</span>
        <span className="ml-auto text-xs text-violet-400">Master</span>
      </div>

      {DEPARTMENTS.map(dept => {
        const agents = AGENTS.filter(a => a.departmentSlug === dept.slug)
        const isExpanded = expanded[dept.slug]

        return (
          <div key={dept.slug}>
            <button
              onClick={() => toggleDept(dept.slug)}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-slate-100 transition-colors',
                dept.bgColor
              )}
            >
              <div className={cn('w-5 h-5 rounded flex items-center justify-center flex-shrink-0', dept.color)}>
                <DeptIcon name={dept.icon} className="w-3.5 h-3.5" />
              </div>
              <span className={cn('text-xs font-semibold flex-1', dept.color)}>{dept.name}</span>
              <span className="text-xs text-slate-400">{agents.length}</span>
              {isExpanded
                ? <ChevronDown className="w-3 h-3 text-slate-400" />
                : <ChevronRight className="w-3 h-3 text-slate-400" />
              }
            </button>

            {isExpanded && (
              <div className="ml-4 mt-0.5 space-y-0.5 border-l border-slate-200 pl-2">
                {agents.map(agent => {
                  const href = `/marketplace/${dept.slug}/${agent.slug}`
                  const isActive = pathname === href
                  return (
                    <Link
                      key={agent.slug}
                      href={href}
                      className={cn(
                        'block px-2 py-1 rounded text-xs transition-colors',
                        isActive
                          ? 'bg-violet-100 text-violet-700 font-medium'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      )}
                    >
                      {agent.name}
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
