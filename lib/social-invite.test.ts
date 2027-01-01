import { afterEach, expect, it } from 'vitest'
import { gallery } from './gallery'
import { giftPath, guessPath, prepareSocialEntry, readGift, readGuess } from './social-invite'

afterEach(() => history.replaceState({}, '', '/'))

it('round-trips all 128 seven-answer quizzes using only the fragment', () => {
  for (let i = 0; i < 128; i++) {
    const bits = [...i.toString(2).padStart(7, '0')].map(bit => bit === '0' ? 0 : 1)
    const [path, code] = guessPath(bits).split('#guess=')
    expect(path).toBe('/guess')
    expect(readGuess(code)).toEqual(bits)
  }
  expect(() => guessPath([1, 0])).toThrow()
  expect(readGuess('1.3k')).toBeNull()
  expect(readGuess('2.00')).toBeNull()
})

it('round-trips each ordered gift without accepting repeated, unknown or extra paintings', () => {
  const paths = new Set<string>()
  for (const a of gallery) for (const b of gallery) for (const c of gallery) {
    if (a === b || b === c || a === c) continue
    const slugs = [a.slug, b.slug, c.slug]
    const link = giftPath(slugs)
    paths.add(link)
    const [path, code] = link.split('#gift=')
    expect(path).toBe('/gallery/gift')
    expect(readGift(code)).toEqual(slugs)
  }
  expect(paths.size).toBe(210)
  expect(readGift('1.011')).toBeNull()
  expect(readGift('1.789')).toBeNull()
  expect(readGift('1.0123')).toBeNull()
  expect(() => giftPath(['night', 'kiss', 'missing'])).toThrow()
})

it('clears even malformed private fragments and preserves unrelated history and attribution', () => {
  history.replaceState({ keep: true }, '', '/gallery/gift?utm_source=chat#gift=1.333')
  prepareSocialEntry()
  expect(location.hash).toBe('')
  expect(location.search).toBe('?utm_source=chat')
  expect(history.state).toEqual({ keep: true, socialInvite: { kind: 'gift', code: 'invalid' } })
  history.replaceState({}, '', '/guess#details')
  prepareSocialEntry()
  expect(location.hash).toBe('#details')
})
