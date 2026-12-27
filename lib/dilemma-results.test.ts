import { expect, it } from 'vitest'
import { decodeInvite, dilemmaInviteUrl } from './dilemma-invite'
import { compareDilemmas, portrait } from './dilemma-results'
import type { Choice } from './dilemmas'

const allA: Choice[] = Array(14).fill(0)
const origin = 'https://example.org'

it('round-trips every possible selection without sending choices in the HTTP URL', () => {
  for (let n = 0; n < 2 ** 14; n++) {
    const bits = n.toString(2).padStart(14, '0')
    const answers = [...bits].map(bit => bit === '0' ? 0 : 1)
    const url = new URL(dilemmaInviteUrl(origin, answers))
    const decoded = decodeInvite(url.hash.slice('#duo='.length))
    if (decoded?.join('') !== bits || url.search || url.pathname !== '/') throw new Error(`Invalid invite at ${n}`)
  }
  expect(() => dilemmaInviteUrl(origin, [1, 0])).toThrow()
})

it.each(['1.00', '1.0000', '1.zzz', '2.000', '1.-11', '1.000&foo'])('rejects an invalid or incompatible invitation: %s', code => {
  expect(decodeInvite(code)).toBeNull()
})

it('excludes different follow-ups rather than awarding a match for equal button positions', () => {
  const friend = [...allA]
  friend[0] = 1
  friend[3] = 1
  const result = compareDilemmas(allA, friend)
  expect(result.matches).toBe(6)
  expect(result.followupMatches).toBe(5)
  expect(result.rows[0].sameFollowup).toBeNull()
  expect(result.talkingPoint.item.theme).toBe('우정과 공정함')
  expect(compareDilemmas(friend, allA)).toEqual(result)
})

it('shows different evidence for opposite choices even with the same number of changes', () => {
  const allB = portrait(Array(14).fill(1))
  expect(portrait(allA).highlights[0].insight).toContain('면접')
  expect(allB.highlights[0].insight).toContain('계약금')
  expect(allB.highlights[1].theme).not.toBe(allB.highlights[0].theme)
  const reversed = portrait(allA.map((_, i) => i % 2 ? 1 : 0))
  expect(reversed.changes).toBe(7)
  expect(reversed.highlights.every(item => item.changed)).toBe(true)
})
