import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { STTInput } from './stt-input'

const router = vi.hoisted(() => ({ push: vi.fn() }))
const authState = vi.hoisted(() => ({ user: null as null | { id: string } }))
vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: authState.user }) }))
vi.mock('posthog-js/react', () => ({ usePostHog: () => undefined }))
vi.mock('framer-motion', async () => {
  const React = await vi.importActual<typeof import('react')>('react')
  const passthrough = (tag: 'div' | 'button' | 'h1' | 'p') => {
    const Component = ({ children, ...props }: Record<string, unknown> & { children?: React.ReactNode }) => {
      const rest = { ...props }
      for (const key of ['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap']) delete rest[key]
      return React.createElement(tag, rest, children)
    }
    return Component
  }
  return {
    motion: { div: passthrough('div'), button: passthrough('button'), h1: passthrough('h1'), p: passthrough('p') },
    AnimatePresence: ({ children }: { children?: React.ReactNode }) => React.createElement(React.Fragment, null, children),
  }
})
vi.mock('@/lib/posthog/concern-entry-events', () => ({ trackConcernEntry: vi.fn() }))
vi.mock('@/lib/supabase/client', () => ({ supabase: { from: () => ({ upsert: async () => ({}) }) } }))

afterEach(() => { cleanup(); vi.restoreAllMocks(); sessionStorage.clear(); vi.unstubAllGlobals(); vi.clearAllMocks(); authState.user = null })

const previewPrescription = { title: '제목', subtitle: '부제', philosopher: { name: '철학자', school: '학파', era: '시대' }, quote: { text: '요약', meaning: '해설', application: '제안' } }

const submitText = (value: string, mode: 'dialogue' | 'reading' = 'reading') => {
  fireEvent.click(screen.getByRole('button', { name: /글로 써도 돼요/ }))
  fireEvent.change(screen.getByPlaceholderText('지금 마음에 있는 이야기를 써주세요'), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: mode === 'dialogue' ? '대화하며 생각하기' : '정리된 관점 읽기' }))
}

describe('STT input prescription routing', () => {
  it('routes guests to the preview prescription instead of the signed-in flow', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ prescription: previewPrescription }) })
    vi.stubGlobal('fetch', fetchMock)
    render(<STTInput />)
    submitText('요즘 마음이 힘들어요')
    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/preview/prescription'))
    expect(fetchMock.mock.calls[0][0]).toBe('/api/prescription/preview')
    expect(JSON.parse(sessionStorage.getItem('previewPrescription')!)).toEqual({ ...previewPrescription, concern: '요즘 마음이 힘들어요' })
  })

  it('keeps the signed-in generate flow for logged-in users', async () => {
    authState.user = { id: 'user-1' }
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ prescriptionId: 'rx-1' }) })
    vi.stubGlobal('fetch', fetchMock)
    render(<STTInput />)
    submitText('요즘 마음이 힘들어요')
    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/prescription/ai/rx-1'))
    expect(fetchMock.mock.calls[0][0]).toBe('/api/prescription/generate')
  })

  it('offers dialogue as an equal first choice without spending an AI request', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<STTInput />)
    submitText('요즘 마음이 힘들어요', 'dialogue')
    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/preview/dialogue'))
    expect(sessionStorage.getItem('dialogueConcern')).toBe('요즘 마음이 힘들어요')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows a recoverable error without losing input when the request fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) })
    vi.stubGlobal('fetch', fetchMock)
    render(<STTInput />)
    submitText('요즘 마음이 힘들어요')
    await waitFor(() => expect(screen.getByText(/관점을 준비하지 못했어요/)).toBeTruthy())
    expect(router.push).not.toHaveBeenCalled()
    expect((screen.getByPlaceholderText('지금 마음에 있는 이야기를 써주세요') as HTMLTextAreaElement).value).toBe('요즘 마음이 힘들어요')
  })

  it('discloses how input is processed before the user chooses', () => {
    render(<STTInput />)
    fireEvent.click(screen.getByText('글로 써도 돼요'))
    expect(screen.getByText(/고민은 AI에 보내 처리해요/)).toBeTruthy()
  })
})
