import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Dilemma } from './dilemma'
import { DilemmaResult } from './dilemma-result'
import { DILEMMAS } from '@/lib/dilemmas'
import { prepareDilemmaEntry } from '@/lib/dilemma-invite'

const track = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: track }))
afterEach(() => {
  cleanup()
  track.mockClear()
  vi.unstubAllGlobals()
  window.history.replaceState({}, '', '/')
})
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

it('offers the same public story before and after answering an invitation, never the private follow-up', () => {
  history.replaceState({}, '', '/#duo=1.000')
  prepareDilemmaEntry()
  render(<Dilemma />)
  const story = () => screen.queryByRole('link', { name: '스토리 카드 저장' })
  expect(story()).toHaveAttribute('href', '/questions/truth-story.jpg')
  click(DILEMMAS[0].options[1])
  expect(story()).toBeNull()
  click(DILEMMAS[0].options[0])
  expect(story()).toHaveAttribute('href', '/questions/truth-story.jpg')
  click('다음 딜레마')
  expect(story()).toHaveAttribute('href', '/questions/fairness-story.jpg')
})

it('changes the follow-up on revision without exposing either choice in analytics', () => {
  render(<Dilemma />)
  click('지금 바로 듣고 싶어요')
  expect(screen.getByRole('heading')).toHaveTextContent('면접')
  click('이전으로')
  click('조금 뒤에 듣고 싶어요')
  expect(screen.getByRole('heading')).toHaveTextContent('계약금')
  click('지금 바로 듣고 싶어요')
  expect(screen.getByRole('heading')).toHaveTextContent('마음이 바뀌었네요')
  expect(track.mock.calls.filter(([event]) => event === 'dilemma_choice_clicked')).toEqual([
    ['dilemma_choice_clicked', { round: 1 }], ['dilemma_choice_clicked', { round: 1 }],
  ])
  expect(track.mock.calls.at(-1)).toEqual(['dilemma_round_completed', { round: 1 }])
})

it('compares each pair instead of scoring a personality, then starts a clean run', () => {
  render(<Dilemma />)
  DILEMMAS.forEach((scene, i) => {
    click(scene.options[i % 2])
    click(scene.options[0])
    click(i === 6 ? '내 선택 모아보기' : '다음 딜레마')
  })
  expect(screen.getAllByRole('listitem')).toHaveLength(7)
  expect(screen.getByText(/일곱 장면 중 3곳/)).toBeVisible()
  expect(track).toHaveBeenCalledWith('dilemma_completed')
  click('다시 선택해 보기')
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
  expect(screen.getByRole('heading')).toHaveTextContent('연인의 마음')
  expect(screen.queryByRole('button', { name: '이전으로' })).not.toBeInTheDocument()
})

it('hides invited answers, preserves attribution, then shares the recipient’s choices only', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  window.history.replaceState({ marker: 1 }, '', '/?utm_source=chat#duo=1.000')
  prepareDilemmaEntry()
  expect(location.hash).toBe('')
  expect(location.search).toBe('?utm_source=chat')
  expect(history.state.marker).toBe(1)
  render(<Dilemma />)
  expect(screen.getByText(/친구가 보낸/)).toBeVisible()
  expect(screen.queryByText('둘의 답 나란히 보기')).toBeNull()
  expect(screen.queryByText(/초대 링크 복사/)).toBeNull()
  DILEMMAS.forEach((scene, i) => {
    click(scene.options[1])
    click(scene.options[1])
    click(i === 6 ? '친구와 내 답 비교하기' : '다음 딜레마')
  })
  expect(screen.getByText('7개 중 0개')).toBeVisible()
  expect(screen.getByText(/서로 다른 꼬리 질문을 받았어요/)).toBeVisible()
  expect(screen.getAllByText('다른 첫 선택')).toHaveLength(7)
  expect(screen.getByText(DILEMMAS[0].followups[1])).toBeVisible()
  expect(screen.getByText(DILEMMAS[0].followups[0])).toBeVisible()
  click('초대 링크 복사')
  await waitFor(() => expect(track).toHaveBeenCalledWith('dilemma_link_copied'))
  expect(writeText).toHaveBeenCalledWith(`${location.origin}/#duo=1.cn3`)
  expect(track).toHaveBeenCalledWith('dilemma_invite_viewed')
  expect(track).toHaveBeenCalledWith('dilemma_comparison_viewed')
  for (const [, properties] of track.mock.calls) expect(Object.keys(properties ?? {})).toEqual(properties ? ['round'] : [])
})

it('handles an unavailable invite as a solo round and leaves unrelated hashes intact', () => {
  history.replaceState({}, '', '/#results')
  prepareDilemmaEntry()
  expect(location.hash).toBe('#results')
  history.replaceState({}, '', '/#duo=wrong')
  prepareDilemmaEntry()
  render(<Dilemma />)
  expect(screen.getByRole('status')).toHaveTextContent('초대 링크를 읽을 수 없어요')
  expect(track).not.toHaveBeenCalledWith('dilemma_invite_viewed')
  click('지금 바로 듣고 싶어요')
  expect(screen.getByRole('heading')).toHaveTextContent('면접')
})

it('never copies on share cancellation and offers a manual link on clipboard denial', async () => {
  const share = vi.fn().mockRejectedValue(Object.assign(new Error(), { name: 'AbortError' }))
  const writeText = vi.fn().mockRejectedValue(new Error('denied'))
  vi.stubGlobal('navigator', { share, clipboard: { writeText } })
  render(<DilemmaResult answers={Array(14).fill(0)} friend={null} />)
  click('공유하기')
  expect(await screen.findByText('공유를 취소했어요.')).toBeVisible()
  expect(writeText).not.toHaveBeenCalled()
  expect(track).not.toHaveBeenCalledWith('dilemma_share_completed')
  click('초대 링크 복사')
  expect(await screen.findByRole('textbox')).toHaveValue(`${location.origin}/#duo=1.000`)
  expect(track).not.toHaveBeenCalledWith('dilemma_link_copied')
})
