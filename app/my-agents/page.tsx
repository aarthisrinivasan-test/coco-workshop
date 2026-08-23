'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { AgentCard } from '@/components/marketplace/AgentCard'
import { createClient } from '@/lib/supabase/client'
import { AGENTS, DEPARTMENTS } from '@/lib/agents/registry'
import type { Agent } from '@/types'
import { BookMarked } from 'lucide-react'
import Link from 'next/link'

export default function MyAgentsPage() {
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('user_agents').select('agent_id').eq('user_id', user.id)
      if (data) setSavedIds(new Set(data.map(r => r.agent_id)))
      setLoading(false)
    }
    load()
  }, [])

  async function handleSave(agentId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('user_agents').delete().eq('user_id', user.id).eq('agent_id', agentId)
    setSavedIds(prev => { const s = new Set(prev); s.delete(agentId); return s })
  }

  const myAgents = AGENTS.filter(a => savedIds.has(a.id))

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-xl font-bold text-slate-900">My Agents</h1>
            <p className="text-sm text-slate-500">Agents you&apos;ve added to your workspace</p>
          </div>

          {loading ? (
            <div className="text-slate-400 text-sm">Loading...</div>
          ) : myAgents.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <BookMarked className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-slate-500 font-medium">No agents added yet</p>
              <p className="text-sm text-slate-400">
                Browse the{' '}
                <Link href="/marketplace" className="text-violet-600 hover:underline">marketplace</Link>
                {' '}and add agents you use regularly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {myAgents.map(agent => {
                const dept = DEPARTMENTS.find(d => d.slug === agent.departmentSlug)!
                return (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    dept={dept}
                    isSaved={true}
                    onSave={handleSave}
                  />
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
