import { expect, it } from 'vitest'
import { encodeTheseusAnswers, decodeTheseusAnswers, buildCompareUrl } from './practice-compare'

it('roundtrips first thought and criteria through the URL encoding', () => {
  const answers = { firstThought: 2, criteria: ['material', 'continuity'] }
  const encoded = encodeTheseusAnswers(answers)
  expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/)
  expect(decodeTheseusAnswers(encoded)).toEqual(answers)
})

it('ignores incomplete invites and accepts text-only first thoughts with valid criteria', () => {
  expect(decodeTheseusAnswers(encodeTheseusAnswers({ firstThought: null, criteria: [] })))
    .toBeNull()
  expect(decodeTheseusAnswers(encodeTheseusAnswers({ firstThought: null, criteria: ['name'] })))
    .toEqual({ firstThought: null, criteria: ['name'] })
  expect(decodeTheseusAnswers(encodeTheseusAnswers({ firstThought: 3, criteria: ['material', 'form', 'continuity', 'name'] })))
    .toEqual({ firstThought: 3, criteria: ['material', 'form', 'continuity', 'name'] })
})

it('keeps criteria in canonical order regardless of input order', () => {
  const decoded = decodeTheseusAnswers(encodeTheseusAnswers({ firstThought: 0, criteria: ['name', 'material'] }))
  expect(decoded?.criteria).toEqual(['material', 'name'])
})

it('rejects malformed input instead of throwing', () => {
  expect(decodeTheseusAnswers('')).toBeNull()
  expect(decodeTheseusAnswers('!!!')).toBeNull()
  expect(decodeTheseusAnswers('a'.repeat(10))).toBeNull()
  expect(decodeTheseusAnswers('Dw')).toBeNull() // first thought outside the four choices
  expect(decodeTheseusAnswers('iQ')).toBeNull() // reserved bit
  expect(decodeTheseusAnswers('CR')).toBeNull() // noncanonical padding
})

it('builds a compare url carrying only the encoded choices', () => {
  const url = buildCompareUrl('https://example.com', '/practice/theseus', { firstThought: 1, criteria: ['form'] })
  expect(url).toMatch(/^https:\/\/example\.com\/practice\/theseus#vs=[A-Za-z0-9_-]+$/)
  expect(new URL(url).search).toBe('')
  expect(decodeTheseusAnswers(url.split('vs=')[1])).toEqual({ firstThought: 1, criteria: ['form'] })
})
