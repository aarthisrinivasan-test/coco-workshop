import { NextRequest, NextResponse } from 'next/server'
import { DEPARTMENTS, AGENTS } from '@/lib/agents/registry'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const dept = searchParams.get('dept')
  const search = searchParams.get('search')?.toLowerCase()

  let agents = AGENTS
  if (dept) agents = agents.filter(a => a.departmentSlug === dept)
  if (search) {
    agents = agents.filter(a =>
      a.name.toLowerCase().includes(search) ||
      a.description.toLowerCase().includes(search) ||
      a.capabilities.some(c => c.toLowerCase().includes(search))
    )
  }

  return NextResponse.json({ departments: DEPARTMENTS, agents })
}
