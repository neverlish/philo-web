import { QUESTIONS, type Choice } from '@/lib/dilemmas'
import { createPublicClient } from '@/lib/supabase/public'

type Context = { params: Promise<{ slug: string }> }
type Vote = { receipt: string; first: Choice; changed: boolean }
const headers = { 'Cache-Control': 'no-store' }
const receipt = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

async function poll(slug: string, vote?: Vote) {
  if (!QUESTIONS.some(item => item.slug === slug)) return new Response(null, { status: 404 })
  try {
    const { data, error } = await createPublicClient().rpc('question_poll_v1', {
      p_slug: slug,
      ...(vote && { p_first: vote.first, p_changed: vote.changed, p_receipt: vote.receipt }),
    }).abortSignal(AbortSignal.timeout(6000))
    // Keep the existing experience intact until the additive migration is live.
    if (!vote && error?.code === 'PGRST202') return new Response(null, { status: 204, headers })
    if (!error && data) return Response.json(data, { headers })
  } catch { /* Never include vote details in logs or errors. */ }
  return new Response(null, { status: 503, headers })
}

export async function GET(_: Request, { params }: Context) {
  return poll((await params).slug)
}

export async function POST(request: Request, { params }: Context) {
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 })
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return new Response(null, { status: 415 })
  }
  const body = await request.json().catch(() => null)
  if (!body || typeof body.receipt !== 'string' || !receipt.test(body.receipt) ||
    (body.first !== 0 && body.first !== 1) || typeof body.changed !== 'boolean') {
    return new Response(null, { status: 400 })
  }
  return poll((await params).slug, body)
}
