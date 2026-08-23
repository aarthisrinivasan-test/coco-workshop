'use client'

export const dynamic = 'force-dynamic'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Sidebar } from '@/components/Sidebar'
import { HierarchyTree } from '@/components/marketplace/HierarchyTree'
import { ChatInterface } from '@/components/nova/ChatInterface'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { getDepartment, getAgent } from '@/lib/agents/registry'
import { createClient } from '@/lib/supabase/client'
import { DeptIcon } from '@/components/marketplace/DeptIcon'
import { cn } from '@/lib/utils'
import { Plus, Check, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function AgentDetailPage({ params }: { params: Promise<{ dept: string; agent: string }> }) {
  const { dept: deptSlug, agent: agentSlug } = use(params)
  const dept = getDepartment(deptSlug)
  const agent = getAgent(deptSlug, agentSlug)
  const router = useRouter()
  const [isSaved, setIsSaved] = useState(false)

  useEffect(() => {
    if (!agent) return
    async function checkSaved() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('user_agents')
        .select('id').eq('user_id', user.id).eq('agent_id', agent!.id).single()
      setIsSaved(!!data)
    }
    checkSaved()
  }, [agent?.id])

  async function toggleSave() {
    if (!agent) return
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (isSaved) {
      await supabase.from('user_agents').delete().eq('user_id', user.id).eq('agent_id', agent.id)
      setIsSaved(false)
    } else {
      await supabase.from('user_agents').upsert({ user_id: user.id, agent_id: agent.id })
      setIsSaved(true)
    }
  }

  if (!dept || !agent) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-slate-500 mb-4">Agent not found.</p>
            <Link href="/marketplace" className="text-violet-600 hover:underline">Back to marketplace</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex flex-1 overflow-hidden">
        {/* Hierarchy tree */}
        <div className="w-52 flex-shrink-0 bg-white border-r border-slate-200 overflow-y-auto">
          <div className="p-3 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Agent Hierarchy</p>
          </div>
          <HierarchyTree />
        </div>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-6 space-y-6">
            <Link href="/marketplace" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
              <ArrowLeft className="w-4 h-4" /> Back to marketplace
            </Link>

            {/* Hero */}
            <div className={cn('rounded-xl border p-6', dept.bgColor, dept.borderColor)}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', dept.bgColor, dept.color)}>
                      <DeptIcon name={dept.icon} className="w-5 h-5" />
                    </div>
                    <span className={cn('text-sm font-semibold', dept.color)}>{dept.name}</span>
                    <Badge variant="outline" className="text-xs">{agent.status}</Badge>
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900">{agent.name}</h1>
                  <p className="text-slate-600 max-w-2xl">{agent.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {agent.capabilities.map(cap => (
                      <Badge key={cap} variant="secondary" className="text-xs">{cap}</Badge>
                    ))}
                  </div>
                </div>
                <Button
                  onClick={toggleSave}
                  variant={isSaved ? 'secondary' : 'default'}
                  className={isSaved ? '' : 'bg-violet-600 hover:bg-violet-700 flex-shrink-0'}
                >
                  {isSaved ? <Check className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                  {isSaved ? 'Added to My Agents' : 'Add to My Agents'}
                </Button>
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="try">Try it</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4 mt-4">
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <h3 className="font-semibold text-slate-900">What this agent does</h3>
                    <p className="text-slate-600 leading-relaxed">{agent.description}</p>
                    <div>
                      <h4 className="text-sm font-medium text-slate-700 mb-2">Capabilities</h4>
                      <ul className="space-y-1">
                        {agent.capabilities.map(cap => (
                          <li key={cap} className="flex items-center gap-2 text-sm text-slate-600">
                            <span className={cn('w-1.5 h-1.5 rounded-full', dept.color.replace('text-', 'bg-'))} />
                            {cap}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-slate-700 mb-2">How to use</h4>
                      <p className="text-sm text-slate-600">
                        Ask Nova any question related to {dept.name.replace('Nova.', '')} — Nova will automatically route it to this agent.
                        You can also use this agent directly from the &quot;Try it&quot; tab.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="try" className="mt-4">
                <Card className="overflow-hidden">
                  <div className="h-[500px] flex flex-col">
                    <div className={cn('px-4 py-2 border-b text-sm font-medium', dept.color, dept.bgColor)}>
                      Chatting with {agent.name}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <ChatInterface />
                    </div>
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
