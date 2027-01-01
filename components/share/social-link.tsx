'use client'

import { Copy, Share2 } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { trackPractice } from '@/lib/posthog/practice-events'

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify)
  window.addEventListener('popstate', notify)
  return () => {
    window.removeEventListener('hashchange', notify)
    window.removeEventListener('popstate', notify)
  }
}

export function useSocialInvite(kind: 'guess' | 'gift') {
  return useSyncExternalStore(subscribe, (): string | null => {
    const entry = window.history.state?.socialInvite
    return entry?.kind === kind ? entry.code : null
  }, () => undefined)
}

const noSubscription = () => () => {}

export function SocialLink({ kind, path, text, reply = false, compact = false }: {
  kind: 'guess' | 'gift' | 'question'
  path: string
  text: string
  reply?: boolean
  compact?: boolean
}) {
  const native = useSyncExternalStore(noSubscription, () => typeof navigator.share === 'function', () => false)
  const [status, setStatus] = useState('')
  const [manual, setManual] = useState('')
  const [pending, setPending] = useState(false)

  async function send(share: boolean) {
    if (pending) return
    const url = new URL(path, window.location.origin).href
    setPending(true)
    setManual('')
    setStatus('')
    trackPractice(share ? `${kind}_share_clicked` : `${kind}_link_clicked`, { entry: reply })
    try {
      if (share) {
        await navigator.share({ title: '오늘의철학', text, url })
        trackPractice(`${kind}_share_completed`, { entry: reply })
      } else {
        await navigator.clipboard.writeText(url)
        trackPractice(`${kind}_link_copied`, { entry: reply })
        setStatus('링크를 복사했어요. 대화창에 붙여 넣어 주세요.')
      }
    } catch (error) {
      if (share && error instanceof Error && error.name === 'AbortError') return
      trackPractice(`${kind}_send_failed`, { entry: reply })
      setManual(url)
    } finally {
      setPending(false)
    }
  }

  const label = kind === 'gift' ? '선물' : kind === 'guess' ? '퀴즈' : '이 질문만'
  return <div className={compact ? 'mt-1 text-xs' : 'mt-3 text-sm'}>
    <div className={`flex items-center justify-center gap-2 ${compact ? 'text-[#82442c]' : 'text-[#243e33]'}`}>
      {native && <button onClick={() => send(true)} disabled={pending}
        className={`flex min-h-11 items-center justify-center gap-2 ${compact ? 'px-2' : 'min-h-12 flex-1 bg-[#243e33] px-2 text-white'}`}>
        <Share2 size={15} /> {label} 공유하기
      </button>}
      <button onClick={() => send(false)} disabled={pending}
        className={`flex min-h-11 items-center justify-center gap-2 ${compact ? 'px-2' : 'min-h-12 flex-1 border border-current px-2'}`}>
        <Copy size={15} /> {native && compact ? '링크 복사' : kind === 'question' ? '이 질문 링크 복사' : `${label} 링크 복사`}
      </button>
    </div>
    {status && <p role="status" className="mt-1 text-center text-xs leading-5">{status}</p>}
    {manual && <label className="mt-2 block">아래 링크를 직접 복사해 주세요.
      <input className="mt-1 w-full border bg-white p-2 text-base text-[#243e33]" readOnly value={manual} onFocus={event => event.target.select()} />
    </label>}
  </div>
}
