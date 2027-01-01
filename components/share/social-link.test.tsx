import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { GiftGallery } from '@/components/explorer/gift-gallery'
import { FriendQuiz } from '@/components/home/friend-quiz'
import { SingleQuestion } from '@/components/home/dilemma'
import { DILEMMAS } from '@/lib/dilemmas'
import { gallery } from '@/lib/gallery'
import { prepareSocialEntry } from '@/lib/social-invite'
import { SocialLink } from './social-link'

const track = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: track }))
vi.mock('@/components/home/question-poll', () => ({ QuestionPoll: () => null }))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  track.mockClear()
  history.replaceState({}, '', '/')
})

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

it('reveals the answers after seven guesses and only sends the new player’s own choices', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  history.replaceState({}, '', '/guess#guess=1.00')
  prepareSocialEntry()
  render(<FriendQuiz />)
  DILEMMAS.forEach((item, i) => {
    expect(screen.queryByText(/친구의 선택 ·/)).toBeNull()
    click(item.options[i % 2])
  })
  expect(screen.getByText('7개 중 4개를 맞혔어요.')).toBeVisible()
  expect(screen.getByText(DILEMMAS[1].conversation)).toBeVisible()
  click('이번엔 내 문제 만들기')
  DILEMMAS.forEach(item => click(item.options[1]))
  click('퀴즈 링크 복사')
  await waitFor(() => expect(track).toHaveBeenCalledWith('guess_link_copied', { entry: true }))
  expect(writeText).toHaveBeenCalledWith(`${location.origin}/guess#guess=1.3j`)
  expect(JSON.stringify(track.mock.calls)).not.toMatch(/3j|1\.00|예상|맞혔|score/)
})

it('lets recipients replace the received works and preview the reply before sharing', async () => {
  const share = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { share })
  vi.stubGlobal('scrollTo', vi.fn())
  history.replaceState({}, '', '/gallery/gift#gift=1.301')
  prepareSocialEntry()
  render(<GiftGallery />)
  expect(screen.getAllByRole('figure').map(fig => fig.querySelector('img')?.alt))
    .toEqual([3, 0, 1].map(i => gallery[i].image.alt))
  click('나도 그림으로 답장하기')
  for (const i of [2, 5, 6]) click(gallery[i].image.label)
  click('1번과 2번 순서 바꾸기')
  click('선물 미리 보기')
  expect(share).not.toHaveBeenCalled()
  expect(screen.getAllByRole('figure')[0].querySelector('img')?.alt).toBe(gallery[5].image.alt)
  click('선물 공유하기')
  await waitFor(() => expect(track).toHaveBeenCalledWith('gift_share_completed', { entry: true }))
  expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: `${location.origin}/gallery/gift#gift=1.526` }))
})

it('re-shares only the public question after changing an answer in a later scene', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  history.replaceState({}, '', '/question/work?via=share')
  render(<SingleQuestion index={4} />)
  const scene = DILEMMAS[4]
  click(scene.options[0])
  expect(screen.getByRole('heading')).toHaveTextContent(scene.followups[0])
  click('이전으로')
  click(scene.options[1])
  expect(screen.getByRole('heading')).toHaveTextContent(scene.followups[1])
  click(scene.options[0])
  expect(screen.getByRole('heading')).toHaveTextContent('바뀌었네요')
  click('이 질문 링크 복사')
  await waitFor(() => expect(track).toHaveBeenCalledWith('question_link_copied', { entry: true }))
  expect(writeText).toHaveBeenCalledWith(`${location.origin}/question/work?via=share`)
  expect(track.mock.calls.filter(([event]) => event === 'question_viewed')).toHaveLength(1)
  expect(track).not.toHaveBeenCalledWith('dilemma_completed')
})

it('does not copy on share cancellation and gives a manual fallback on clipboard failure', async () => {
  const writeText = vi.fn().mockRejectedValue(new Error('denied'))
  const share = vi.fn().mockRejectedValue(Object.assign(new Error(), { name: 'AbortError' }))
  vi.stubGlobal('navigator', { share, clipboard: { writeText } })
  render(<SocialLink kind="guess" path="/guess#guess=1.00" text="test" />)
  click('퀴즈 공유하기')
  await waitFor(() => expect(screen.getByRole('button', { name: '퀴즈 링크 복사' })).toBeEnabled())
  expect(writeText).not.toHaveBeenCalled()
  click('퀴즈 링크 복사')
  expect(await screen.findByRole('textbox')).toHaveValue(`${location.origin}/guess#guess=1.00`)
  expect(JSON.stringify(track.mock.calls)).not.toMatch(/completed|copied/)
})
