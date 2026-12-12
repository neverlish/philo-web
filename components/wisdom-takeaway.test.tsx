import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WisdomTakeaway } from './wisdom-takeaway'
import { DISCOVERIES_KEY, parseDiscoveries } from '@/lib/discoveries'

const track = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog/discovery-events', () => ({ trackDiscovery: track }))

let data: Map<string, string>
let denyWrites: boolean
beforeEach(() => {
  data = new Map<string, string>()
  denyWrites = false
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { if (denyWrites) throw new Error('denied'); data.set(key, value) },
    removeItem: (key: string) => { data.delete(key) },
  })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); track.mockClear() })

const practices = [
  { title: '일의 범위 나누기', description: '오늘 할 일을 나눕니다.' },
  { title: '조정 요청하기', description: '우선순위를 요청합니다.' },
  { title: '종료선 적기', description: '멈출 시점을 정합니다.' },
]

describe('Wisdom takeaway', () => {
  it('lets the reader carry one practice into their saved lines', () => {
    render(<WisdomTakeaway slug="burnout" practices={practices} accent="#9A5B38" />)
    expect(data.size).toBe(0)
    fireEvent.click(screen.getByRole('button', { name: /조정 요청하기/ }))
    fireEvent.click(screen.getByRole('button', { name: /남기기/ }))
    const saved = parseDiscoveries(data.get(DISCOVERIES_KEY)!)
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({ episode: 'burnout', kind: 'practice', text: '조정 요청하기' })
    expect(screen.getByText(/생각의 흔적에 남겼어요/)).toBeTruthy()
    expect(track).toHaveBeenCalledWith('discovery_saved', { episode: 'burnout', kind: 'practice' })
  })

  it('treats not choosing as a complete experience with no save control', () => {
    render(<WisdomTakeaway slug="burnout" practices={practices} accent="#9A5B38" />)
    expect(screen.queryByRole('button', { name: /남기기/ })).toBeNull()
    expect(screen.getByText(/고르지 않고 지나가도 충분해요/)).toBeTruthy()
  })

  it('allows deselecting before saving', () => {
    render(<WisdomTakeaway slug="burnout" practices={practices} accent="#9A5B38" />)
    fireEvent.click(screen.getByRole('button', { name: /조정 요청하기/ }))
    fireEvent.click(screen.getByRole('button', { name: '고르지 않기' }))
    expect(screen.queryByRole('button', { name: /남기기/ })).toBeNull()
    expect(data.size).toBe(0)
  })

  it('reports storage failure honestly without losing the list', () => {
    denyWrites = true
    render(<WisdomTakeaway slug="burnout" practices={practices} accent="#9A5B38" />)
    fireEvent.click(screen.getByRole('button', { name: /종료선 적기/ }))
    fireEvent.click(screen.getByRole('button', { name: /남기기/ }))
    expect(screen.getByRole('alert').textContent).toMatch(/저장하지 못했어요/)
    expect(screen.getByRole('button', { name: /종료선 적기/, pressed: true })).toBeTruthy()
    expect(data.size).toBe(0)
    expect(track).toHaveBeenCalledWith('discovery_storage_failed', { episode: 'burnout' })
  })

  it('never includes practice text in analytics events', () => {
    render(<WisdomTakeaway slug="burnout" practices={practices} accent="#9A5B38" />)
    fireEvent.click(screen.getByRole('button', { name: /일의 범위 나누기/ }))
    for (const call of track.mock.calls) {
      expect(JSON.stringify(call[1] ?? {})).not.toMatch(/일의 범위/)
    }
  })
})
