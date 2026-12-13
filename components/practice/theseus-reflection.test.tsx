import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { TheseusReflection } from './theseus-reflection'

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

it('walks from the ship through criteria conflict to comparison without required writing', () => {
  render(<TheseusReflection />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('모든 판자가 바뀐 배는')
  click('배에 오르기')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('먼저, 내 첫 생각은요?')
  expect(screen.getByRole('button', { name: '기준 살펴보기' })).toBeDisabled()
  click('무엇을 기준으로 하느냐에 따라 달라요')
  click('기준 살펴보기')
  expect(screen.getByRole('button', { name: '낡은 판자의 행방 듣기' })).toBeDisabled()
  click('그것을 이루는 재료와 부분들')
  click('끊기지 않고 이어져 온 역사')
  click('낡은 판자의 행방 듣기')
  // criteria pointing at different ships: the conflict is surfaced
  expect(screen.getByText(/재료와 부분들 → 재조립된 배/)).toBeInTheDocument()
  expect(screen.getByText(/이어져 온 역사 → 수리되어 온 배/)).toBeInTheDocument()
  expect(screen.getByText(/서로 다른 배를 가리키네요/)).toBeInTheDocument()
  click('처음 생각과 비교하기')
  expect(screen.getByText('무엇을 기준으로 하느냐에 따라 달라요')).toBeInTheDocument()
  expect(screen.getByText(/몇 년 전의 나와 같은 사람일까요/)).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '이 질문에서 남은 것 하나' })).toBeInTheDocument()
})

it('points form-only criteria at both ships instead of a conflict', () => {
  render(<TheseusReflection />)
  click('배에 오르기')
  click('아직 잘 모르겠어요')
  click('기준 살펴보기')
  click('형태와 만든 방식')
  click('낡은 판자의 행방 듣기')
  expect(screen.getByText(/형태와 만든 방식 → 두 배 모두/)).toBeInTheDocument()
  expect(screen.queryByText(/서로 다른 배를 가리키네요/)).not.toBeInTheDocument()
  expect(screen.getByText(/한쪽을 가리키네요/)).toBeInTheDocument()
})

it('tracks milestones once each', () => {
  render(<TheseusReflection />)
  click('배에 오르기')
  click('아직 잘 모르겠어요')
  click('기준 살펴보기')
  click('그것을 이루는 재료와 부분들')
  click('낡은 판자의 행방 듣기')
  click('처음 생각과 비교하기')
  const events = capture.mock.calls.map(c => c[0])
  expect(events).toEqual(['theseus_practice_started', 'theseus_practice_criteria_explored', 'theseus_practice_compared'])
})
