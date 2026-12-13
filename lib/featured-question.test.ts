import { expect, it } from 'vitest'
import { FEATURED_QUESTIONS, getFeaturedQuestion } from './featured-question'

it('rotates deterministically through the questions by KST day', () => {
  const first = getFeaturedQuestion('2026-04-16')
  expect(getFeaturedQuestion('2026-04-16')).toEqual(first)
  const next = getFeaturedQuestion('2026-04-17')
  expect(next).not.toEqual(first)
  const cycle = new Set(Array.from({ length: FEATURED_QUESTIONS.length }, (_, offset) => {
    const day = 16 + offset
    return getFeaturedQuestion(`2026-04-${day}`).episode
  }))
  expect(cycle.size).toBe(FEATURED_QUESTIONS.length)
})

it('covers every question over consecutive days and survives malformed input', () => {
  expect(getFeaturedQuestion('not-a-date')).toEqual(FEATURED_QUESTIONS[0])
  expect(getFeaturedQuestion('')).toEqual(FEATURED_QUESTIONS[0])
})

it('points every question at an existing curiosity episode with an image', () => {
  for (const question of FEATURED_QUESTIONS) {
    expect(['plato', 'aristotle', 'descartes', 'promise', 'theseus', 'recurrence']).toContain(question.episode)
    expect(question.image).toMatch(/^\/explorer\/.+\.webp$/)
    expect(question.question.length).toBeGreaterThan(0)
    expect(question.hook.length).toBeGreaterThan(0)
  }
})
