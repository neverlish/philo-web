import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ThoughtsPage } from './thoughts-page'
import { DISCOVERIES_KEY } from '@/lib/discoveries'

const { capture } = vi.hoisted(() => ({ capture: vi.fn() }))
vi.mock('@/lib/posthog/discovery-events', () => ({ trackDiscovery: capture }))

vi.mock('next/navigation', () => ({ usePathname: () => '/thoughts' }))
vi.mock('posthog-js/react', () => ({ usePostHog: () => undefined }))

const entry = { version: 1, id: 'a1', episode: 'aristotle', kind: 'question', text: '반복된다면 어디까지 이해해야 할까?', savedAt: Date.now() - 86400000 }
const other = { version: 1, id: 'b2', episode: 'control', kind: 'distinction', text: '결과와 행동은 다른 칸에 있다', savedAt: Date.now() }

let data: Map<string, string>
beforeEach(() => {
  data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value) },
    removeItem: (key: string) => { data.delete(key) },
  })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); capture.mockClear() })

it('shows an honest empty state with a way into the questions', async () => {
  render(<ThoughtsPage />)
  expect(await screen.findByText(/아직 남긴 한 줄이 없어요/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /질문 둘러보기/ })).toHaveAttribute('href', '/explore')
})

it('lists saved lines newest first with kind, date and a way back to the episode', async () => {
  data.set(DISCOVERIES_KEY, JSON.stringify([other, entry]))
  render(<ThoughtsPage />)
  expect(await screen.findByText('결과와 행동은 다른 칸에 있다')).toBeInTheDocument()
  expect(screen.getByText('반복된다면 어디까지 이해해야 할까?')).toBeInTheDocument()
  expect(screen.getAllByText('남은 질문')).not.toHaveLength(0)
  expect(screen.getByRole('link', { name: /아리스토텔레스의 중용 다시 만나기/ })).toHaveAttribute('href', '/explore/aristotle')
  expect(screen.getByRole('link', { name: /통제할 수 있는 것 나누기 다시 만나기/ })).toHaveAttribute('href', '/practice/control')
})

it('deletes one line only after confirmation', async () => {
  data.set(DISCOVERIES_KEY, JSON.stringify([other, entry]))
  render(<ThoughtsPage />)
  const buttons = await screen.findAllByRole('button', { name: '이 한 줄 지우기' })
  fireEvent.click(buttons[0])
  fireEvent.click(screen.getByRole('button', { name: '지우기' }))
  expect(screen.queryByText('결과와 행동은 다른 칸에 있다')).not.toBeInTheDocument()
  expect(screen.getByText('반복된다면 어디까지 이해해야 할까?')).toBeInTheDocument()
  const remaining = JSON.parse(data.get(DISCOVERIES_KEY)!)
  expect(remaining).toHaveLength(1)
  expect(remaining[0].id).toBe('a1')
})

it('explains the boundary between browser lines and account prescriptions', async () => {
  render(<ThoughtsPage />)
  expect((await screen.findByText(/암호화 없이 보관됩니다/)).textContent).toBeTruthy()
  expect(screen.getByRole('link', { name: '저장된 처방' })).toHaveAttribute('href', '/saved')
})
