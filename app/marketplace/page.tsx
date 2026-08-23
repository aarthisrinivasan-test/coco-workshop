'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { HierarchyTree } from '@/components/marketplace/HierarchyTree'
import { AgentCard } from '@/components/marketplace/AgentCard'
import { DeptIcon } from '@/components/marketplace/DeptIcon'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { DEPARTMENTS, AGENTS } from '@/lib/agents/registry'
import type { Department } from '@/types'
import { Search } from 'lucide-react'

export default function MarketplacePage() {
  const [search, setSearch] = useState('')
  const [activeDept, setActiveDept] = useState<string | null>(null)
  const [savedAgents, setSavedAgents] = useState<Set<string>>(new Set())

  useEffect(() => {
    async function loadSaved() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('user_agents').select('agent_id').eq('user_id', user.id)
      if (data) setSavedAgents(new Set(data.map(r => r.agent_id)))
    }
    loadSaved()
  }, [])

  async function handleSave(agentId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (savedAgents.has(agentId)) {
      await supabase.from('user_agents').delete().eq('user_id', user.id).eq('agent_id', agentId)
      setSavedAgents(prev => { const s = new Set(prev); s.delete(agentId); return s })
    } else {
      await supabase.from('user_agents').upsert({ user_id: user.id, agent_id: agentId })
      setSavedAgents(prev => new Set([...prev, agentId]))
    }
  }

  const filteredAgents = AGENTS.filter(a => {
    const matchesDept = !activeDept || a.departmentSlug === activeDept
    const matchesSearch = !search || (
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase()) ||
      a.capabilities.some(c => c.toLowerCase().includes(search.toLowerCase()))
    )
    return matchesDept && matchesSearch
  })

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex flex-1 overflow-hidden">
        {/* Hierarchy tree panel */}
        <div className="w-52 flex-shrink-0 bg-white border-r border-slate-200 overflow-y-auto">
          <div className="p-3 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Agent Hierarchy</p>
          </div>
          <HierarchyTree />
        </div>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900">Agent Marketplace</h1>
                <p className="text-sm text-slate-500">{AGENTS.length} agents across {DEPARTMENTS.length} departments</p>
              </div>
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search agents..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Department filter tabs */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setActiveDept(null)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                  !activeDept ? 'bg-violet-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                )}
              >
                All agents
              </button>
              {DEPARTMENTS.map(dept => (
                <button
                  key={dept.slug}
                  onClick={() => setActiveDept(activeDept === dept.slug ? null : dept.slug)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                    activeDept === dept.slug
                      ? `${dept.color} ${dept.bgColor} border ${dept.borderColor}`
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  )}
                >
                  <DeptIcon name={dept.icon} className="w-3.5 h-3.5" />
                  {dept.name}
                </button>
              ))}
            </div>

            {/* Agent grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredAgents.map(agent => {
                const dept = DEPARTMENTS.find(d => d.slug === agent.departmentSlug)!
                return (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    dept={dept}
                    isSaved={savedAgents.has(agent.id)}
                    onSave={handleSave}
                  />
                )
              })}
            </div>

            {filteredAgents.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                No agents match your search.
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
