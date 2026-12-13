import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { FeaturedQuestion } from './featured-question'
import { FEATURED_QUESTIONS } from '@/lib/featured-question'

const { capture, capturePractice } = vi.hoisted(() => ({ capture: vi.fn(), capturePractice: vi.fn() }))
vi.mock('@/lib/posthog/explorer-events', () => ({ trackExplorer: capture }))
vi.mock('@/lib/posthog/home-practice-events', () => ({ trackHomePractice: capturePractice }))
afterEach(() => { cleanup(); capture.mockClear() })

it('opens with one curiosity question as the main heading and a direct episode link', () => {
  render(<FeaturedQuestion />)
  const questions = FEATURED_QUESTIONS.map(q => q.question.replace(/\s/g, ''))
  const heading = screen.getByRole('heading', { level: 1 })
  expect(questions).toContain(heading.textContent!.replace(/\s/g, ''))
  const start = screen.getByRole('link', { name: /이 질문에서 시작하기/ })
  expect(start.getAttribute('href')).toMatch(/^\/(explore\/(plato|aristotle|descartes)|practice\/(promise|theseus|recurrence))$/)
  expect(screen.getByText(/로그인 없이/)).toBeInTheDocument()
})

it('tracks episode entry and index entry separately', () => {
  render(<FeaturedQuestion />)
  fireEvent.click(screen.getByRole('link', { name: /이 질문에서 시작하기/ }))
  const tracked = capture.mock.calls.length + capturePractice.mock.calls.length
  expect(tracked).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('link', { name: /다른 질문 둘러보기/ }))
  expect(capture).toHaveBeenLastCalledWith('explorer_entry_clicked', 'index', { source: 'home' })
})

it('renders crawlable links on the server', () => {
  const html = renderToStaticMarkup(<FeaturedQuestion />)
  expect(html).toContain('href="/explore"')
  expect(html).toMatch(/href="\/(explore\/(plato|aristotle|descartes)|practice\/(promise|theseus|recurrence))"/)
})
