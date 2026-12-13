import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { RecurrenceReflection } from './recurrence-reflection'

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

it('walks from the demon’s proposal through reframing to comparison without required writing', () => {
  render(<RecurrenceReflection />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('이 삶이, 영원히 반복된다면')
  click('악마의 제안 듣기')
  expect(screen.getByRole('button', { name: '비우고 싶은 것 살펴보기' })).toBeDisabled()
  click('끔찍해요. 다시는 겪기 싫은 순간이 떠올라요')
  click('비우고 싶은 것 살펴보기')
  click('후회가 남은 선택들')
  click('의미 없이 흘려보낸 시간')
  click('악마의 조건 듣기')
  // reframes are shown for each pick, including the forward-looking boredom signal
  expect(screen.getByText(/후회는 배움이 남긴 흔적/)).toBeInTheDocument()
  expect(screen.getByText(/앞으로를 바꾸라는 신호/)).toBeInTheDocument()
  expect(screen.getByText(/통째로 — 이 삶을 한 번 더라고/)).toBeInTheDocument()
  click('처음 반응과 비교하기')
  expect(screen.getByText('끔찍해요. 다시는 겪기 싫은 순간이 떠올라요')).toBeInTheDocument()
  expect(screen.getByText(/다시 살아도 좋을 하루를 — 오늘 살고 있나요/)).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '이 질문에서 남은 것 하나' })).toBeInTheDocument()
})

it('lets a user with nothing to remove skip the pick step and still reach the end', () => {
  render(<RecurrenceReflection />)
  click('악마의 제안 듣기')
  click('아직 잘 모르겠어요')
  click('비우고 싶은 것 살펴보기')
  // no moments picked — proceeding is allowed
  click('악마의 조건 듣기')
  expect(screen.getByText(/이미 절반쯤 답해져 있는 셈/)).toBeInTheDocument()
  click('처음 반응과 비교하기')
  expect(screen.getByRole('heading', { name: '이 질문에서 남은 것 하나' })).toBeInTheDocument()
})

it('tracks milestones once each', () => {
  render(<RecurrenceReflection />)
  click('악마의 제안 듣기')
  click('순간마다 다를 것 같아요')
  click('비우고 싶은 것 살펴보기')
  click('후회가 남은 선택들')
  click('악마의 조건 듣기')
  click('처음 반응과 비교하기')
  const events = capture.mock.calls.map(c => c[0])
  expect(events).toEqual(['recurrence_practice_started', 'recurrence_practice_moments_explored', 'recurrence_practice_compared'])
})
