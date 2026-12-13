import { describe, expect, it } from 'vitest'
import { episodeForType } from './episode-map'
import { PHILOSOPHER_TYPES, type PhilosopherKey } from './data'

describe('episodeForType', () => {
  it('maps types with genuine thematic overlap to personal episodes', () => {
    expect(episodeForType('epictetus')).toMatchObject({ path: '/practice/control', personal: true })
    expect(episodeForType('kant')).toMatchObject({ path: '/practice/promise', personal: true })
    expect(episodeForType('socrates')).toMatchObject({ path: '/explore/plato', personal: true })
    expect(episodeForType('confucius')).toMatchObject({ path: '/practice/friendship', personal: true })
  })

  it('falls back to the exploration hub instead of forcing weak mappings', () => {
    for (const key of ['epicurus', 'zhuangzi', 'kierkegaard'] as PhilosopherKey[]) {
      expect(episodeForType(key)).toMatchObject({ path: '/explore', personal: false })
    }
  })

  it('covers every philosopher type with a valid destination', () => {
    for (const key of Object.keys(PHILOSOPHER_TYPES) as PhilosopherKey[]) {
      const link = episodeForType(key)
      expect(link.path).toMatch(/^\//)
      expect(link.question.length).toBeGreaterThan(0)
    }
  })
})
