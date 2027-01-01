import { beforeEach, expect, it, vi } from 'vitest'
import { GET, POST } from './route'

const rpc = vi.hoisted(() => vi.fn())
vi.mock('@/lib/supabase/public', () => ({ createPublicClient: () => ({ rpc }) }))
const path = 'http://localhost/api/question-poll/love'
const params = { params: Promise.resolve({ slug: 'love' }) }
const vote = { receipt: '21552913-8703-4cff-bb2f-eebe23bcabd2', first: 0, changed: false }
const tally = { total: 1, minimum: 5, groups: null, accepted: true }
function send(body: unknown) {
  return POST(new Request(path, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  }), params)
}
beforeEach(() => {
  rpc.mockReset().mockReturnValue({ abortSignal: async () => ({ data: tally, error: null }) })
})

it('does not accept malformed receipts, choices, changes or unknown questions', async () => {
  for (const data of [null, { ...vote, first: 2 }, { ...vote, first: '0' }, { ...vote, receipt: 'x' }, { ...vote, changed: 1 }]) {
    expect((await send(data)).status).toBe(400)
  }
  expect((await GET(new Request(path), { params: Promise.resolve({ slug: 'other' }) })).status).toBe(404)
  expect(rpc).not.toHaveBeenCalled()
})

it('uses only public read parameters and forwards no private profile fields on writes', async () => {
  const read = await GET(new Request(path), params)
  expect(read.headers.get('cache-control')).toBe('no-store')
  expect(rpc).toHaveBeenCalledWith('question_poll_v1', { p_slug: 'love' })
  const write = await send({ ...vote, text: 'private', user_id: 'private' })
  expect(await write.json()).toEqual(tally)
  expect(rpc).toHaveBeenLastCalledWith('question_poll_v1', {
    p_slug: 'love', p_first: 0, p_changed: false, p_receipt: vote.receipt,
  })
})

it('hides an uninstalled poll and never reports an unconfirmed vote as accepted', async () => {
  rpc.mockReturnValue({ abortSignal: async () => ({ data: null, error: { code: 'PGRST202' } }) })
  expect((await GET(new Request(path), params)).status).toBe(204)
  expect((await send(vote)).status).toBe(503)
})
