import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { gallery } from '@/lib/gallery'
import { PersonalExhibition } from './personal-exhibition'

const mocks = vi.hoisted(() => ({ track: vi.fn(), render: vi.fn() }))
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: mocks.track }))
vi.mock('@/lib/exhibition-image', () => ({ renderExhibition: mocks.render }))

const button = (name: string) => screen.getByRole('button', { name })
const click = (name: string) => fireEvent.click(button(name))
const pick = (index: number) => click(gallery[index].image.label)
const file = new File(['mock'], 'exhibition.png', { type: 'image/png' })

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = vi.fn(() => 'blob:exhibition')
    static revokeObjectURL = vi.fn()
  })
  mocks.render.mockResolvedValue(file)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

it('requires three distinct paintings, preserves order on edit, and clears the card on restart', async () => {
  render(<PersonalExhibition />)
  pick(0)
  pick(1)
  expect(button('내 전시 열기')).toBeDisabled()
  pick(2)
  expect(button(gallery[3].image.label)).toBeDisabled()
  pick(1)
  expect(button('내 전시 열기')).toBeDisabled()
  pick(3)
  click('1번과 2번 순서 바꾸기')
  click('내 전시 열기')
  await screen.findByRole('button', { name: '감상 카드 저장' })
  expect(mocks.render).toHaveBeenCalledWith({
    works: [gallery[2], gallery[0], gallery[3]], date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
  })
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(gallery[2].exhibition.title)
  expect(screen.getByRole('img')).toHaveAttribute('alt', expect.stringContaining(gallery[3].exhibition.question))
  click('작품과 순서 바꾸기')
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:exhibition')
  expect(button('내 전시 열기')).toBeEnabled()
  click('2번과 3번 순서 바꾸기')
  click('내 전시 열기')
  await screen.findByRole('button', { name: '감상 카드 저장' })
  expect(mocks.render.mock.lastCall?.[0].works).toEqual([gallery[2], gallery[3], gallery[0]])
  click('처음부터 고르기')
  expect(button('내 전시 열기')).toBeDisabled()
  expect(screen.queryByRole('button', { pressed: true })).toBeNull()
  expect(mocks.track.mock.calls.every(args => args.length === 1)).toBe(true)
})

it('shares only the generated image, not the selection, and does not count cancellation', async () => {
  const share = vi.fn().mockRejectedValueOnce(Object.assign(new Error(), { name: 'AbortError' })).mockResolvedValueOnce(undefined)
  vi.stubGlobal('navigator', { share, canShare: () => true })
  render(<PersonalExhibition />)
  ;[0, 1, 2].forEach(pick)
  click('내 전시 열기')
  const action = await screen.findByRole('button', { name: '이미지 공유' })
  fireEvent.click(action)
  await waitFor(() => expect(action).toBeEnabled())
  expect(share).toHaveBeenCalledWith({ files: [file] })
  expect(mocks.track).not.toHaveBeenCalledWith('exhibition_share_completed')
  expect(mocks.track).not.toHaveBeenCalledWith('exhibition_share_failed')
  fireEvent.click(action)
  await waitFor(() => expect(mocks.track).toHaveBeenCalledWith('exhibition_share_completed'))
})

it('keeps the full reading available when PNG creation fails', async () => {
  mocks.render.mockRejectedValueOnce(new Error('decode failed'))
  render(<PersonalExhibition />)
  ;[3, 4, 1].forEach(pick)
  click('내 전시 열기')
  expect(await screen.findByRole('alert')).toHaveTextContent('화면 캡처')
  expect(screen.getByText(gallery[4].exhibition.line)).toBeVisible()
  expect(screen.getByText(gallery[1].exhibition.question)).toBeVisible()
  expect(screen.queryByRole('button', { name: '감상 카드 저장' })).toBeNull()
  expect(mocks.track).not.toHaveBeenCalledWith('exhibition_card_completed')
})
