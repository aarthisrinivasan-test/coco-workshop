import { NextRequest } from 'next/server'
import { anthropic, MODEL, estimateCost } from '@/lib/anthropic'
import { classifyIntent, getAgentSystemPrompt, buildRoutingPath } from '@/lib/nova-router'
import { createServerClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  const { query, sessionId } = await req.json()

  if (!query?.trim()) {
    return new Response(JSON.stringify({ error: 'Query is required' }), { status: 400 })
  }

  // Classify intent
  const routing = await classifyIntent(query)
  const routingPath = buildRoutingPath(routing.department, routing.agent)
  const systemPrompt = getAgentSystemPrompt(routing.department, routing.agent)

  const startTime = Date.now()

  // Stream the sub-agent response
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      // Send routing info first
      controller.enqueue(encoder.encode(
        `data: ${JSON.stringify({ type: 'routing', routingPath, department: routing.department, agent: routing.agent, confidence: routing.confidence })}\n\n`
      ))

      let fullResponse = ''
      let inputTokens = 0
      let outputTokens = 0

      try {
        const anthropicStream = anthropic.messages.stream({
          model: MODEL,
          max_tokens: 1024,
          system: systemPrompt,
          messages: [{ role: 'user', content: query }],
        })

        for await (const event of anthropicStream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            fullResponse += event.delta.text
            controller.enqueue(encoder.encode(
              `data: ${JSON.stringify({ type: 'text', text: event.delta.text })}\n\n`
            ))
          }
          if (event.type === 'message_delta' && event.usage) {
            outputTokens = event.usage.output_tokens
          }
          if (event.type === 'message_start' && event.message.usage) {
            inputTokens = event.message.usage.input_tokens
          }
        }

        const durationMs = Date.now() - startTime
        const costUsd = estimateCost(inputTokens, outputTokens)

        // Save run to Supabase (best-effort, don't fail stream)
        try {
          const supabase = await createServerClient()
          const { data: { user } } = await supabase.auth.getUser()

          if (user) {
            // Find agent id from registry
            const { AGENTS } = await import('@/lib/agents/registry')
            const agent = AGENTS.find(
              a => a.departmentSlug === routing.department && a.slug === routing.agent
            )

            await supabase.from('agent_runs').insert({
              user_id: user.id,
              agent_id: agent?.id ?? null,
              session_id: sessionId ?? null,
              user_prompt: query,
              response: fullResponse,
              routing_path: routingPath,
              tokens_input: inputTokens,
              tokens_output: outputTokens,
              cost_usd: costUsd,
              duration_ms: durationMs,
            })
          }
        } catch {
          // Non-fatal
        }

        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: 'done', durationMs, tokensInput: inputTokens, tokensOutput: outputTokens, costUsd })}\n\n`
        ))
      } catch (err) {
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: 'error', message: String(err) })}\n\n`
        ))
      } finally {
        controller.close()
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
