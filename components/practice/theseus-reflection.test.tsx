import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { TheseusReflection } from './theseus-reflection'
import { decodeTheseusAnswers, encodeTheseusAnswers, prepareCompareEntry } from '@/lib/practice-compare'

const { capture } = vi.hoisted(() => ({ capture: vi.fn() }))
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: capture }))
vi.mock('@/lib/posthog/discovery-events', () => ({ trackDiscovery: vi.fn() }))
function openInvite(suffix: string) {
  window.history.replaceState({ marker: 1 }, '', `/practice/theseus${suffix}`)
  prepareCompareEntry()
}

beforeEach(() => {
  openInvite('')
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

it.each(['#', '?'])('hides a friend’s choices until the end for %svs links', separator => {
  // 친구: 첫 생각 0번(여전히 같은 배), 기준 재료. 나는 첫 생각 2번, 기준 연속성으로 겪는다.
  const friendEncoded = encodeTheseusAnswers({ firstThought: 0, criteria: ['material'] })
  openInvite(`${separator}vs=${friendEncoded}`)
  expect(window.location.href).not.toContain('vs=')
  expect(window.history.state.marker).toBe(1)
  render(<TheseusReflection />)
  expect(screen.getByText(/친구가 먼저 겪어보고 보낸 질문이에요/)).toBeInTheDocument()
  expect(screen.queryByText('친구와 나란히 놓아보면')).not.toBeInTheDocument()
  expect(screen.queryByText(/여전히 같은 배라고 봐요/)).not.toBeInTheDocument()

  click('배에 오르기')
  click('무엇을 기준으로 하느냐에 따라 달라요')
  click('기준 살펴보기')
  click('끊기지 않고 이어져 온 역사')
  click('낡은 판자의 행방 듣기')
  click('친구와 내 선택 비교하기')

  const result = screen.getByRole('heading', { name: '친구와 나란히 놓아보면' })
  expect(screen.getAllByRole('heading')[1]).toBe(result)
  expect(screen.getByText(/여전히 같은 배라고 봐요/)).toBeInTheDocument()
  expect(screen.getByText('그것을 이루는 재료와 부분들')).toBeInTheDocument()
  expect(screen.getByText('끊기지 않고 이어져 온 역사')).toBeInTheDocument()
  // 겹치는 기준이 없는 조합
  expect(screen.getByText(/잣대가 하나도 겹치지 않네요/)).toBeInTheDocument()
})

it('does not show comparison without a valid compare parameter but keeps the share invite', () => {
  render(<TheseusReflection />)
  click('배에 오르기')
  click('아직 잘 모르겠어요')
  click('기준 살펴보기')
  click('형태와 만든 방식')
  click('낡은 판자의 행방 듣기')
  click('처음 생각과 비교하기')
  expect(screen.queryByText('친구와 나란히 놓아보면')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: '비교 링크 복사하기' })).toBeInTheDocument()
})

it('ignores a malformed compare parameter', () => {
  openInvite('?utm_source=share&vs=!!!broken!!!')
  expect(window.location.search).toBe('?utm_source=share')
  render(<TheseusReflection />)
  expect(screen.queryByText(/친구가 먼저 겪어보고 보낸 질문이에요/)).not.toBeInTheDocument()
})

it('tracks reveal only on visibility and copy only after successful clipboard write', async () => {
  let visible: (entries: { isIntersecting: boolean; intersectionRatio: number }[]) => void
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private callback: typeof visible) {}
    observe(target: Element) { if (target.id === 'compare-choices') visible = this.callback }
    unobserve() {}
    disconnect() {}
  })
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  openInvite('#vs=' + encodeTheseusAnswers({ firstThought: 1, criteria: ['form'] }))
  render(<TheseusReflection />)
  click('배에 오르기')
  click('아직 잘 모르겠어요')
  click('기준 살펴보기')
  click('그것을 이루는 재료와 부분들')
  click('낡은 판자의 행방 듣기')
  click('친구와 내 선택 비교하기')
  visible!([{ isIntersecting: true, intersectionRatio: 0.1 }])
  expect(capture).not.toHaveBeenCalledWith('theseus_compare_revealed')
  visible!([{ isIntersecting: true, intersectionRatio: 0.8 }])
  click('비교 링크 복사하기')
  expect(capture).not.toHaveBeenCalledWith('theseus_compare_link_copied')
  await waitFor(() => expect(capture).toHaveBeenCalledWith('theseus_compare_link_copied'))
  expect(decodeTheseusAnswers(new URL(writeText.mock.calls[0][0]).hash.slice(4)))
    .toEqual({ firstThought: 3, criteria: ['material'] })
  const events = capture.mock.calls.map(c => c[0])
  expect(events).toContain('theseus_compare_landed')
  expect(events).toContain('theseus_compare_revealed')
  expect(events).toContain('theseus_compare_link_copied')
})

it('offers a choices-only link if clipboard permission is denied, without logging success', async () => {
  vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } })
  render(<TheseusReflection />)
  click('배에 오르기')
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'private note' } })
  click('기준 살펴보기')
  click('형태와 만든 방식')
  click('낡은 판자의 행방 듣기')
  click('처음 생각과 비교하기')
  click('비교 링크 복사하기')
  const manual = await screen.findByRole('textbox', { name: /복사가 되지 않았어요/ })
  expect(manual).toHaveValue(`${location.origin}/practice/theseus#vs=EA`)
  expect(capture).toHaveBeenCalledWith('theseus_compare_copy_failed')
  expect(capture).not.toHaveBeenCalledWith('theseus_compare_link_copied')
  expect(JSON.stringify(capture.mock.calls)).not.toContain('private note')
  click('이전으로')
  click('처음 생각과 비교하기')
  expect(screen.queryByText(/복사가 되지 않았어요/)).not.toBeInTheDocument()
})
