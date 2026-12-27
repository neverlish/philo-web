import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { CouncilRoom } from './council-room'

const track = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: track, practiceAnalyticsHeaders: () => ({}) }))
const fetchStub = vi.fn()
beforeEach(() => vi.stubGlobal('fetch', fetchStub))
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.resetAllMocks() })
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const draft = () => screen.getByLabelText('어떤 고민을 꺼내볼까요?')
const fill = () => fireEvent.change(draft(), { target: { value: '나만의 고민' } })

it('keeps the example local, including when a private draft is already present', () => {
  render(<CouncilRoom />)
  fill()
  click(/예시 보기/)
  expect(screen.getAllByRole('button', { name: /의 질문으로 대화하기/ })).toHaveLength(3)
  click('니체의 질문으로 대화하기')
  expect(screen.getByRole('region', { name: '대화 내용' })).toHaveTextContent('직함이나 연봉')
  click('내 고민 적기')
  expect(draft()).toHaveValue('나만의 고민')
  expect(fetchStub).not.toHaveBeenCalled()
  expect(JSON.stringify(track.mock.calls)).not.toContain('나만의 고민')
})

it('carries only the selected perspective into the follow-up and keeps content out of events', async () => {
  const council = {
    tension: '다른 두 기준',
    socrates: { view: '전제', question: '전제는?' },
    epicurus: { view: '마음의 평안', question: '평온한 저녁은?' },
    nietzsche: { view: '의지', question: '바라는 일은?' },
  }
  fetchStub.mockResolvedValueOnce(Response.json({ council })).mockResolvedValueOnce(Response.json({ reply: '답을 들었어요.' }))
  render(<CouncilRoom />)
  fill()
  click('AI로 회의 열기')
  await screen.findByText('다른 두 기준')
  expect(JSON.parse(fetchStub.mock.calls[0][1].body)).toEqual({ mode: 'council', concern: '나만의 고민' })
  click('에피쿠로스의 질문으로 대화하기')
  expect(fetchStub).toHaveBeenCalledTimes(1)
  fireEvent.change(screen.getByLabelText('내 생각 이어서 적기'), { target: { value: '나만의 대답' } })
  click('보내기')
  await waitFor(() => expect(track).toHaveBeenCalledWith('dialogue_reply_received', expect.anything()))
  expect(JSON.parse(fetchStub.mock.calls[1][1].body)).toMatchObject({
    mode: 'dialogue', concern: '나만의 고민', context: '에피쿠로스의 관점: 마음의 평안',
    messages: [{ role: 'assistant', content: '평온한 저녁은?' }, { role: 'user', content: '나만의 대답' }],
  })
  expect(JSON.stringify(track.mock.calls)).not.toMatch(/나만의|에피쿠로스|평온한/)
})

it('keeps the draft after a rate limit and prioritizes help over philosophy for an urgent response', async () => {
  fetchStub.mockResolvedValueOnce(new Response('', { status: 429 })).mockResolvedValueOnce(Response.json({ urgent: true }))
  render(<CouncilRoom />)
  fill()
  click('AI로 회의 열기')
  expect(await screen.findByRole('alert')).toHaveTextContent('요청 한도')
  expect(draft()).toHaveValue('나만의 고민')
  click('AI로 회의 열기')
  await screen.findByText('지금은 안전이 먼저예요.')
  expect(screen.queryByText('의견이 갈리는 지점')).toBeNull()
  expect(screen.getByRole('alert')).toHaveTextContent('119')
})
