'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'
import { formatInTimeZone } from 'date-fns-tz'
import { DISCOVERY_KIND_LABELS, loadDiscoveries, removeDiscovery, type DiscoveryRecord } from '@/lib/discoveries'
import { getEpisodeLink } from '@/lib/discovery-prompts'
import { trackDiscovery } from '@/lib/posthog/discovery-events'
import { BottomNav } from '@/components/navigation/bottom-nav'

function formatDay(savedAt: number): string {
  return formatInTimeZone(new Date(savedAt), 'Asia/Seoul', 'yyyy년 M월 d일')
}

// Read-only home for the lines a user chose to keep in this browser.
// Explains what these records are and are not, and never mixes them
// with account-based prescriptions.
export function ThoughtsPage() {
  const [records, setRecords] = useState<DiscoveryRecord[] | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  useEffect(() => {
    // Browser-only records must be read after hydration to match server markup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecords(loadDiscoveries())
    trackDiscovery('thoughts_viewed')
  }, [])

  function remove(id: string) {
    if (removeDiscovery(id)) {
      setRecords(current => (current ?? []).filter(entry => entry.id !== id))
      setConfirmId(null)
      trackDiscovery('thought_deleted')
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
    <main className="mx-auto w-full max-w-md flex-1 px-6 pb-10 pt-6 text-[#29372f]">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted underline underline-offset-4">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> 오늘의철학
      </Link>

      <header className="mt-8 border-b border-[#35463d]/20 pb-8">
        <p className="text-[10px] tracking-[0.22em] text-muted">생각의 흔적</p>
        <h1 className="mt-4 font-serif text-3xl leading-relaxed">이 브라우저에<br />남긴 한 줄들</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          탐구 끝에서 직접 고르거나 적어 저장한 한 줄이 여기에 남아요.
          이 기기에만 보관되며 다른 기기와 동기화되지 않습니다.
        </p>
      </header>

      {records === null ? (
        <p role="status" className="py-12 text-sm text-muted">불러오고 있어요…</p>
      ) : records.length === 0 ? (
        <section className="py-12">
          <p className="text-sm leading-8">아직 남긴 한 줄이 없어요. 질문 하나를 끝까지 살펴보면 마지막에 남길 수 있어요. 저장은 언제나 선택입니다.</p>
          <Link href="/explore" className="mt-6 inline-flex min-h-11 items-center text-sm underline underline-offset-4">질문 둘러보기 →</Link>
        </section>
      ) : (
        <ul className="divide-y divide-[#35463d]/15">
          {records.map(record => {
            const link = getEpisodeLink(record.episode)
            return (
              <li key={record.id} className="py-7">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[11px] tracking-widest text-[#715b3b]">{DISCOVERY_KIND_LABELS[record.kind]}</p>
                  <p className="text-[11px] text-muted">{formatDay(record.savedAt)}</p>
                </div>
                <div className="mt-3 flex items-start gap-4">
                  {link && (link.image ? (
                    <Image src={link.image} alt="" width={1536} height={1024} className="mt-1 h-16 w-24 flex-none object-cover" />
                  ) : (
                    <span aria-hidden="true" className="mt-1 flex h-16 w-24 flex-none items-center justify-center" style={{ backgroundColor: `${link.accent}14` }}>
                      <span className="font-serif text-2xl" style={{ color: link.accent }}>{link.symbol}</span>
                    </span>
                  ))}
                  <p className="whitespace-pre-wrap break-words font-serif text-lg leading-8">{record.text}</p>
                </div>
                {link && (
                  <Link
                    href={link.path}
                    prefetch={false}
                    onClick={() => trackDiscovery('thought_episode_clicked', { episode: record.episode })}
                    className="mt-3 inline-flex min-h-11 items-center text-xs underline underline-offset-4"
                  >
                    {link.label} 다시 만나기 →
                  </Link>
                )}
                <div className="mt-1">
                  {confirmId === record.id ? (
                    <span className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="text-xs text-muted">이 한 줄을 지울까요? 되돌릴 수 없어요.</span>
                      <button type="button" className="min-h-11 underline" onClick={() => remove(record.id)}>지우기</button>
                      <button type="button" className="min-h-11 underline" onClick={() => setConfirmId(null)}>취소</button>
                    </span>
                  ) : (
                    <button type="button" className="min-h-11 text-[11px] text-muted underline underline-offset-4" onClick={() => setConfirmId(record.id)}>이 한 줄 지우기</button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <section className="mt-10 border-t border-[#35463d]/20 pt-8 text-xs leading-6 text-muted">
        <h2 className="font-serif text-base text-[#29372f]">이 기록은 무엇이고, 무엇이 아닌가요</h2>
        <p className="mt-3">여기 있는 한 줄은 이 브라우저의 저장소에 암호화 없이 보관됩니다. 브라우저 데이터를 지우면 복구할 수 없고, 공용 기기라면 저장하지 않는 편이 좋아요.</p>
        <p className="mt-2">로그인해서 받은 처방은 계정에 저장되는 별도 기록입니다. <Link href="/saved" className="underline underline-offset-4">저장된 처방</Link>에서 볼 수 있어요.</p>
      </section>
    </main>
    <BottomNav />
    </div>
  )
}
