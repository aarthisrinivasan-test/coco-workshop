'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { AGENTS, DEPARTMENTS } from '@/lib/agents/registry'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, Legend,
} from 'recharts'
import { Activity, DollarSign, Zap, Clock } from 'lucide-react'

interface RunRow {
  id: string
  agent_id: string
  routing_path: string
  tokens_input: number
  tokens_output: number
  cost_usd: number
  duration_ms: number
  created_at: string
}

const DEPT_COLORS: Record<string, string> = {
  sales: '#3b82f6',
  hr: '#22c55e',
  finance: '#a855f7',
  dts: '#f97316',
}

export default function AnalyticsPage() {
  const [runs, setRuns] = useState<RunRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('agent_runs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(200)
      if (data) setRuns(data as RunRow[])
      setLoading(false)
    }
    load()
  }, [])

  const totalRuns = runs.length
  const totalTokens = runs.reduce((s, r) => s + r.tokens_input + r.tokens_output, 0)
  const totalCost = runs.reduce((s, r) => s + (r.cost_usd || 0), 0)
  const avgDuration = runs.length ? Math.round(runs.reduce((s, r) => s + r.duration_ms, 0) / runs.length) : 0

  // Top agents by usage
  const agentCounts = runs.reduce<Record<string, number>>((acc, r) => {
    if (r.agent_id) acc[r.agent_id] = (acc[r.agent_id] || 0) + 1
    return acc
  }, {})
  const topAgents = Object.entries(agentCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([agentId, count]) => {
      const agent = AGENTS.find(a => a.id === agentId)
      const dept = DEPARTMENTS.find(d => d.slug === agent?.departmentSlug)
      return { name: agent?.name ?? agentId, count, dept: agent?.departmentSlug ?? '', color: DEPT_COLORS[agent?.departmentSlug ?? ''] ?? '#6b7280' }
    })

  // Runs over time (last 7 days)
  const now = new Date()
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (6 - i))
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  })
  const runsByDay = days.map(label => {
    const d = new Date(now)
    const offset = 6 - days.indexOf(label)
    d.setDate(d.getDate() - offset)
    const dateStr = d.toISOString().split('T')[0]
    const dayRuns = runs.filter(r => r.created_at.startsWith(dateStr))
    const byDept: Record<string, number> = {}
    dayRuns.forEach(r => {
      const agent = AGENTS.find(a => a.id === r.agent_id)
      if (agent) byDept[agent.departmentSlug] = (byDept[agent.departmentSlug] || 0) + 1
    })
    return { label, ...byDept }
  })

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Analytics</h1>
            <p className="text-sm text-slate-500">Your Nova usage metrics</p>
          </div>

          {loading ? (
            <div className="text-slate-400 text-sm">Loading...</div>
          ) : (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total runs', value: totalRuns, icon: Activity, color: 'text-violet-600' },
                  { label: 'Total tokens', value: totalTokens.toLocaleString(), icon: Zap, color: 'text-blue-600' },
                  { label: 'Total cost', value: `$${totalCost.toFixed(4)}`, icon: DollarSign, color: 'text-green-600' },
                  { label: 'Avg response', value: `${(avgDuration / 1000).toFixed(1)}s`, icon: Clock, color: 'text-orange-600' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <Card key={label}>
                    <CardContent className="p-4 flex items-center gap-3">
                      <Icon className={`w-8 h-8 ${color}`} />
                      <div>
                        <p className="text-2xl font-bold text-slate-900">{value}</p>
                        <p className="text-xs text-slate-500">{label}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {runs.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center text-slate-400">
                    No runs yet. Start chatting with Nova to see your usage here.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {/* Runs over time */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium text-slate-700">Runs by department (last 7 days)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={220}>
                        <LineChart data={runsByDay}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: 11 }} />
                          {DEPARTMENTS.map(d => (
                            <Line key={d.slug} type="monotone" dataKey={d.slug} name={d.name}
                              stroke={DEPT_COLORS[d.slug]} strokeWidth={2} dot={false} />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Top agents */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium text-slate-700">Top agents by usage</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={topAgents} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                          <XAxis type="number" tick={{ fontSize: 11 }} />
                          <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
                          <Tooltip />
                          <Bar dataKey="count" name="Runs" radius={[0, 4, 4, 0]}>
                            {topAgents.map((entry, i) => (
                              <rect key={i} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Recent runs table */}
              {runs.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-slate-700">Recent runs</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50">
                            {['Routing path', 'Tokens', 'Cost', 'Duration', 'Time'].map(h => (
                              <th key={h} className="text-left px-4 py-2 text-xs font-medium text-slate-500">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {runs.slice(0, 20).map(run => (
                            <tr key={run.id} className="border-b border-slate-50 hover:bg-slate-50">
                              <td className="px-4 py-2 text-xs text-slate-700 max-w-xs truncate">{run.routing_path}</td>
                              <td className="px-4 py-2 text-xs text-slate-600">{(run.tokens_input + run.tokens_output).toLocaleString()}</td>
                              <td className="px-4 py-2 text-xs text-slate-600">${(run.cost_usd || 0).toFixed(5)}</td>
                              <td className="px-4 py-2 text-xs text-slate-600">{(run.duration_ms / 1000).toFixed(1)}s</td>
                              <td className="px-4 py-2 text-xs text-slate-500">{new Date(run.created_at).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
