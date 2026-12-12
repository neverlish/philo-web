import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PromiseReflection } from './promise-reflection'

const { capture } = vi.hoisted(() => ({ capture: vi.fn() }))
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: capture }))
vi.mock('@/lib/posthog/discovery-events', () => ({ trackDiscovery: vi.fn() }))

beforeEach(() => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value) },
    removeItem: (key: string) => { data.delete(key) },
  })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); capture.mockClear() })

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

it('walks curiosity-first from imagination to comparison without any required writing', () => {
  render(<PromiseReflection />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('아무도 보지 않는다면')
  click('반지를 손에 넣기')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('먼저, 내 첫 생각은요?')
  // cannot proceed without any first thought
  expect(screen.getByRole('button', { name: '내가 지키는 이유 살펴보기' })).toBeDisabled()
  click('약속마다 다를 것 같아요')
  click('내가 지키는 이유 살펴보기')
  // reasons step requires at least one pick
  expect(screen.getByRole('button', { name: '반지를 끼워보기' })).toBeDisabled()
  click('남에게 보이기 때문에')
  click('그런 사람으로 살고 싶기 때문에')
  click('반지를 끼워보기')
  expect(screen.getByText('반지 앞에서 사라지는 이유')).toBeInTheDocument()
  expect(screen.getByText('그래도 남는 이유')).toBeInTheDocument()
  click('처음 생각과 비교하기')
  expect(screen.getByText('약속마다 다를 것 같아요')).toBeInTheDocument()
  // the ending is the discovery card, not a forced conclusion
  expect(screen.getByRole('heading', { name: '이 질문에서 남은 것 하나' })).toBeInTheDocument()
})

it('shows the challenge itself when every chosen reason vanishes before the ring', () => {
  render(<PromiseReflection />)
  click('반지를 손에 넣기')
  click('보는 사람이 없어도 지켜야 한다고 봐요')
  click('내가 지키는 이유 살펴보기')
  click('남에게 보이기 때문에')
  click('벌이나 손해가 두렵기 때문에')
  click('반지를 끼워보기')
  expect(screen.getByText(/글라우콘의 질문은 바로 그 지점이에요/)).toBeInTheDocument()
  expect(screen.queryByText('그래도 남는 이유')).not.toBeInTheDocument()
})

it('tracks milestones once without carrying any chosen content', () => {
  render(<PromiseReflection />)
  click('반지를 손에 넣기')
  click('아직 잘 모르겠어요')
  click('내가 지키는 이유 살펴보기')
  click('이전으로')
  click('내가 지키는 이유 살펴보기')
  expect(capture.mock.calls.filter(([event]) => event === 'promise_practice_started')).toHaveLength(1)
  for (const [, properties] of capture.mock.calls) {
    expect(properties ?? {}).not.toHaveProperty('text')
    expect(properties ?? {}).not.toHaveProperty('answer')
  }
})
