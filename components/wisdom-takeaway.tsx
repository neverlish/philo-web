'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import { saveDiscovery } from '@/lib/discoveries'
import { trackDiscovery } from '@/lib/posthog/discovery-events'

type Practice = { title: string; description: string }

// The closing moment of a reading experience: the reader may carry one of the
// three practices with them. Choosing nothing is fine; saving is local-only.
export function WisdomTakeaway({ slug, practices, accent }: { slug: string; practices: Practice[]; accent: string }) {
  const [selected, setSelected] = useState<number | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function pick(index: number) {
    setError('')
    if (selected === index) {
      setSelected(null)
      return
    }
    setSelected(index)
    trackDiscovery('discovery_option_selected', { episode: slug, kind: 'practice' })
  }

  function save() {
    if (selected === null) return
    const record = saveDiscovery({ episode: slug, kind: 'practice', text: practices[selected].title })
    if (record) {
      setSaved(true)
      trackDiscovery('discovery_saved', { episode: slug, kind: 'practice' })
    } else {
      setError('이 브라우저에 저장하지 못했어요. 세 가지는 화면에 그대로 있으니 필요하면 옮겨 적어주세요.')
      trackDiscovery('discovery_storage_failed', { episode: slug })
    }
  }

  return (
    <div className="ph-no-capture ph-mask mt-8" data-private>
      <ol className="divide-y divide-white/15">
        {practices.map((practice, index) => {
          const active = selected === index
          return (
            <li key={practice.title}>
              <button
                type="button"
                aria-pressed={active}
                disabled={saved}
                onClick={() => pick(index)}
                className="grid w-full grid-cols-[2rem_1fr_auto] items-start gap-3 py-5 text-left first:pt-0 last:pb-0 disabled:cursor-default"
              >
                <span className="font-mono text-xs text-white/40">{index + 1}</span>
                <span>
                  <span className="block font-serif text-lg">{practice.title}</span>
                  <span className="mt-2 block text-sm leading-6 text-white/60">{practice.description}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`mt-1 flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${active ? 'border-transparent' : 'border-white/30'}`}
                  style={active ? { backgroundColor: accent } : undefined}
                >
                  {active && <Check className="h-3 w-3 text-white" strokeWidth={2.5} />}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      {saved ? (
        <div className="mt-6 border-t border-white/15 pt-6">
          <p role="status" className="text-sm leading-7 text-white/85">생각의 흔적에 남겼어요. 다음 방문에서 지난 생각으로 다시 만날 수 있어요.</p>
          <Link href="/thoughts" prefetch={false} className="mt-2 inline-flex min-h-11 items-center text-sm text-white/85 underline underline-offset-4">남긴 한 줄 보기 →</Link>
        </div>
      ) : (
        <div className="mt-6 border-t border-white/15 pt-6">
          <p className="text-xs leading-6 text-white/55">
            셋 중 오늘 가져갈 하나를 골라둘 수 있어요. 저장은 선택이며 이 브라우저에만 암호화 없이 보관되니 공용 기기에서는 저장하지 마세요. 고르지 않고 지나가도 충분해요.
          </p>
          {selected !== null && (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={save}
                className="min-h-12 rounded-xl px-5 py-3 text-sm transition-all active:scale-95"
                style={{ backgroundColor: accent, color: '#F4F0E8' }}
              >
                「{practices[selected].title}」 남기기
              </button>
              <button type="button" onClick={() => setSelected(null)} className="min-h-11 text-sm text-white/70 underline underline-offset-4">고르지 않기</button>
            </div>
          )}
          {error && <p role="alert" className="mt-4 text-sm leading-7 text-white/85">{error}</p>}
        </div>
      )}
    </div>
  )
}
