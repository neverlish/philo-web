import { expect, it } from 'vitest'
import { parseDiscoveries } from './discoveries'

const now = Date.now()
const record = { version: 1, id: 'abc123', episode: 'aristotle', kind: 'distinction', text: '사실과 해석은 다르다', savedAt: now }

it('accepts valid entries and drops malformed ones instead of the whole list', () => {
  const raw = JSON.stringify([record, { ...record, id: '' }, null, 'junk', { ...record, id: 'b', kind: 'question' }])
  const parsed = parseDiscoveries(raw, now)
  expect(parsed).toHaveLength(2)
  expect(parsed[0]).toEqual(record)
  expect(parsed[1].kind).toBe('question')
})

it.each([
  'broken',
  'null',
  '{}',
  JSON.stringify([{ ...record, version: 2 }]),
  JSON.stringify([{ ...record, kind: 'insight' }]),
  JSON.stringify([{ ...record, text: '' }]),
  JSON.stringify([{ ...record, text: '   ' }]),
  JSON.stringify([{ ...record, text: 'a'.repeat(141) }]),
  JSON.stringify([{ ...record, savedAt: now + 1000 }]),
  JSON.stringify([{ ...record, episode: '' }]),
])('rejects malformed or unsupported records: %s', raw => {
  expect(parseDiscoveries(raw, now)).toEqual([])
})

it('caps the list at fifty entries', () => {
  const many = Array.from({ length: 60 }, (_, index) => ({ ...record, id: `id${index}` }))
  expect(parseDiscoveries(JSON.stringify(many), now)).toHaveLength(50)
})
