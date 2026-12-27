import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Gallery } from './gallery'
import { gallery, galleryPath } from '@/lib/gallery'

const track = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: track }))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  track.mockClear()
  history.replaceState({}, '', '/')
})

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

it('uses the same selection for pins and labels, even when the markers are hidden', () => {
  render(<Gallery index={0} />)
  expect(screen.queryByRole('heading', { level: 2 })).toBeNull()
  click('그림 속 소용돌이')
  expect(screen.getByRole('button', { name: '소용돌이' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('되돌아오는 생각')
  click('그림만 보기')
  expect(screen.queryByRole('button', { name: '그림 속 소용돌이' })).toBeNull()
  click('불 켜진 마을')
  click('표시 보기')
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('돌아가고 싶은 곳')
  expect(screen.getByRole('button', { name: '그림 속 불 켜진 마을' })).toHaveAttribute('aria-pressed', 'true')
  expect(track.mock.calls.filter(([event]) => event === 'gallery_detail_clicked')).toEqual([
    ['gallery_detail_clicked'], ['gallery_detail_clicked'],
  ])
})

it('copies the painting alone and only records success after the clipboard resolves', async () => {
  history.replaceState({}, '', '/gallery/night?source=private#focus')
  let resolve!: () => void
  const writeText = vi.fn(() => new Promise<void>(done => { resolve = done }))
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  render(<Gallery index={0} />)
  click('사이프러스')
  click('그림 링크 복사')
  expect(writeText).toHaveBeenCalledWith(`${location.origin}/gallery/night`)
  expect(track).not.toHaveBeenCalledWith('gallery_link_copied')
  resolve()
  await waitFor(() => expect(track).toHaveBeenCalledWith('gallery_link_copied'))
})

it('offers the correct manual link on the final painting and loops back to the first', async () => {
  vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } })
  render(<Gallery index={gallery.length - 1} />)
  click('그림 링크 복사')
  expect(await screen.findByRole('textbox')).toHaveValue(`${location.origin}${galleryPath(gallery[gallery.length - 1])}`)
  expect(track).not.toHaveBeenCalledWith('gallery_link_copied')
  expect(screen.getByRole('link', { name: '첫 그림' })).toHaveAttribute('href', galleryPath(gallery[0]))
})
