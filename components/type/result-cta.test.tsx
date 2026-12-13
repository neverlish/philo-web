import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ResultCta } from './result-tracker'

vi.mock('posthog-js/react', () => ({ usePostHog: () => undefined }))

afterEach(() => { cleanup(); sessionStorage.clear() })

describe('ResultCta conversion paths', () => {
  it('leads with the personal question for types with a genuine episode fit', () => {
    render(<ResultCta philosopherKey="epictetus" philosopherName="에픽테토스" />)
    const link = screen.getByRole('link', { name: /무엇이 내 선택이고/ })
    expect(link.getAttribute('href')).toBe('/practice/control')
    expect(screen.getByText('이번 답변과 가까운 질문')).toBeTruthy()
  })

  it('leads with the exploration hub for types without a forced mapping', () => {
    render(<ResultCta philosopherKey="zhuangzi" philosopherName="장자" />)
    const link = screen.getByRole('link', { name: /질문 둘러보기/ })
    expect(link.getAttribute('href')).toBe('/explore')
  })

  it('keeps the concern path available as a quiet secondary choice', () => {
    render(<ResultCta philosopherKey="kant" philosopherName="칸트" />)
    const quiet = screen.getByRole('link', { name: /직접 이야기하고 싶다면/ })
    expect(quiet.getAttribute('href')).toBe('/opening')
  })
})
