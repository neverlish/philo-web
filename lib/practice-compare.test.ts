import { expect, it } from 'vitest'
import { encodeTheseusAnswers, decodeTheseusAnswers, buildCompareUrl } from './practice-compare'

it('roundtrips first thought and criteria through the URL encoding', () => {
  const answers = { firstThought: 2, criteria: ['material', 'continuity'] }
  const encoded = encodeTheseusAnswers(answers)
  expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/)
  expect(decodeTheseusAnswers(encoded)).toEqual(answers)
})

it('roundtrips empty and full selections', () => {
  expect(decodeTheseusAnswers(encodeTheseusAnswers({ firstThought: null, criteria: [] })))
    .toEqual({ firstThought: null, criteria: [] })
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
})

it('builds a compare url carrying only the encoded choices', () => {
  const url = buildCompareUrl('https://example.com', '/practice/theseus', { firstThought: 1, criteria: ['form'] })
  expect(url).toMatch(/^https:\/\/example\.com\/practice\/theseus\?vs=[A-Za-z0-9_-]+$/)
  expect(decodeTheseusAnswers(url.split('vs=')[1])).toEqual({ firstThought: 1, criteria: ['form'] })
})
