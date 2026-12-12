import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DiscoveryCard } from './discovery-card'
import { DISCOVERIES_KEY, parseDiscoveries } from '@/lib/discoveries'

const { capture } = vi.hoisted(() => ({ capture: vi.fn() }))
vi.mock('@/lib/posthog/discovery-events', () => ({ trackDiscovery: capture }))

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

const suggestion = '사정을 이해하는 것과 내 불편을 말하는 것은 함께 가능하다'

it('saves a confirmed suggestion to this browser only after an explicit choice', () => {
  render(<DiscoveryCard episode="aristotle" />)
  expect(data.size).toBe(0)
  fireEvent.click(screen.getByText(suggestion))
  fireEvent.click(screen.getByRole('button', { name: '이 브라우저에 저장하기' }))
  const saved = parseDiscoveries(data.get(DISCOVERIES_KEY)!)
  expect(saved).toHaveLength(1)
  expect(saved[0]).toMatchObject({ episode: 'aristotle', kind: 'distinction', text: suggestion })
  expect(screen.getByRole('heading', { name: '한 장을 남겼어요' })).toBeInTheDocument()
  expect(capture).toHaveBeenCalledWith('discovery_saved', { episode: 'aristotle', kind: 'distinction' })
})

it('ends cleanly without saving and never treats skipping as failure', () => {
  render(<DiscoveryCard episode="aristotle" />)
  fireEvent.click(screen.getByText(suggestion))
  fireEvent.click(screen.getByRole('button', { name: '저장하지 않고 마치기' }))
  expect(data.size).toBe(0)
  expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  expect(capture).toHaveBeenCalledWith('discovery_completed_unsaved', { episode: 'aristotle', kind: 'distinction' })
})

it('dismisses without any selection and records nothing', () => {
  render(<DiscoveryCard episode="aristotle" />)
  fireEvent.click(screen.getByRole('button', { name: '고르지 않고 마치기' }))
  expect(data.size).toBe(0)
  expect(capture).toHaveBeenCalledWith('discovery_dismissed', expect.objectContaining({ episode: 'aristotle' }))
})

it('requires both text and kind before accepting a custom line', () => {
  render(<DiscoveryCard episode="aristotle" />)
  fireEvent.click(screen.getByRole('button', { name: '직접 한 줄 적기' }))
  const confirm = screen.getByRole('button', { name: '이 한 줄로 정하기' })
  expect(confirm).toBeDisabled()
  fireEvent.change(screen.getByLabelText(/내 말로 한 줄/), { target: { value: '내가 직접 적은 한 줄' } })
  expect(confirm).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: '남은 질문' }))
  expect(confirm).toBeEnabled()
  fireEvent.click(confirm)
  fireEvent.click(screen.getByRole('button', { name: '이 브라우저에 저장하기' }))
  const saved = parseDiscoveries(data.get(DISCOVERIES_KEY)!)
  expect(saved[0]).toMatchObject({ kind: 'question', text: '내가 직접 적은 한 줄' })
})

it('keeps the line visible when the browser refuses storage', () => {
  render(<DiscoveryCard episode="aristotle" />)
  fireEvent.click(screen.getByText(suggestion))
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('denied') })
  fireEvent.click(screen.getByRole('button', { name: '이 브라우저에 저장하기' }))
  expect(screen.getByRole('alert')).toHaveTextContent('저장하지 못했어요')
  expect(screen.getByText(suggestion)).toBeInTheDocument()
  expect(capture).toHaveBeenCalledWith('discovery_storage_failed', { episode: 'aristotle' })
})

it('returns to the options when asked to choose again', () => {
  render(<DiscoveryCard episode="aristotle" />)
  fireEvent.click(screen.getByText(suggestion))
  fireEvent.click(screen.getByRole('button', { name: '다시 고르기' }))
  expect(screen.getByRole('heading', { name: '이 질문에서 남은 것 하나' })).toBeInTheDocument()
  expect(data.size).toBe(0)
})

it('renders nothing for an unknown episode', () => {
  const { container } = render(<DiscoveryCard episode="unknown" />)
  expect(container).toBeEmptyDOMElement()
})
