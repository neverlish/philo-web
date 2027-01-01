import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { QuestionPoll } from './question-poll'

const track = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: track }))
const fetchPoll = vi.fn()
const summary = { total: 9, minimum: 5, groups: [{ count: 6, changed: 3 }, { count: 3, changed: null }], accepted: false }
const vote = '내 선택도 익명 집계에 더하기'

beforeEach(() => vi.stubGlobal('fetch', fetchPoll))
afterEach(() => {
  cleanup()
  localStorage.clear()
  fetchPoll.mockReset()
  track.mockClear()
  vi.unstubAllGlobals()
})

it('reads without a receipt or answers and compares changes only within the same branch', async () => {
  fetchPoll.mockResolvedValueOnce(Response.json(summary))
  render(<QuestionPoll slug="love" first={0} second={1} />)
  expect(await screen.findByText('67%')).toBeVisible()
  expect(screen.getByText(/50%.*6건 중 3건/)).toBeVisible()
  expect(fetchPoll).toHaveBeenCalledTimes(1)
  expect(fetchPoll.mock.calls[0][0]).toBe('/api/question-poll/love')
  expect(fetchPoll.mock.calls[0][1].body).toBeUndefined()
  expect(fetchPoll.mock.calls[0][1].credentials).toBe('omit')
  expect(localStorage.length).toBe(0)
})

it('withholds percentages for small samples and allows refreshing without joining', async () => {
  fetchPoll.mockResolvedValueOnce(Response.json({ ...summary, total: 4, groups: null }))
    .mockResolvedValueOnce(Response.json(summary))
  render(<QuestionPoll slug="ten" first={1} second={1} />)
  expect(await screen.findByText(/1건 더 모이면/)).toBeVisible()
  expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '집계 새로고침' }))
  expect(await screen.findByText('33%')).toBeVisible()
  expect(screen.getByText(/같은 첫 선택 3건/)).toBeVisible()
  expect(fetchPoll.mock.calls[1][1].body).toBeUndefined()
})

it('reuses receipts after an uncertain write, without new votes or leaking answers on revision', async () => {
  fetchPoll.mockResolvedValueOnce(Response.json(summary)).mockRejectedValueOnce(new Error('timeout'))
    .mockResolvedValueOnce(Response.json(summary)).mockResolvedValueOnce(Response.json(summary))
  const view = render(<QuestionPoll slug="ten" first={1} second={0} />)
  fireEvent.click(await screen.findByText(vote))
  expect(await screen.findByText(/참여 여부/)).toBeVisible()
  fireEvent.click(screen.getByText(vote))
  await waitFor(() => expect(track).toHaveBeenCalledWith('question_poll_duplicate'))
  const [, first, retry] = fetchPoll.mock.calls
  expect(JSON.parse(first[1].body)).toEqual({ first: 1, changed: true, receipt: expect.any(String) })
  expect(first[1].body).toBe(retry[1].body)
  expect(track).not.toHaveBeenCalledWith('question_poll_submitted')
  view.unmount()
  render(<QuestionPoll slug="ten" first={0} second={0} />)
  expect(await screen.findByText('67%')).toBeVisible()
  expect(screen.queryByText(vote)).toBeNull()
  expect(fetchPoll.mock.calls[3][1].body).toBeUndefined()
  expect(track.mock.calls.every(args => args.length === 1)).toBe(true)
})

it('updates totals only after confirmation and keeps participation separate by question', async () => {
  fetchPoll.mockResolvedValueOnce(Response.json(summary))
    .mockResolvedValueOnce(Response.json({ ...summary, total: 10, accepted: true, groups: [{ count: 7, changed: 4 }, summary.groups[1]] }))
    .mockResolvedValueOnce(Response.json(summary))
  const view = render(<QuestionPoll slug="love" first={0} second={1} />)
  fireEvent.click(await screen.findByText(vote))
  expect(await screen.findByText('70%')).toBeVisible()
  expect(screen.getByText(/57%.*7건 중 4건/)).toBeVisible()
  expect(track).toHaveBeenCalledWith('question_poll_submitted')
  view.unmount()
  render(<QuestionPoll slug="truth" first={1} second={1} />)
  expect(await screen.findByText(vote)).toBeEnabled()
})
