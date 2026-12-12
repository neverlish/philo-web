'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { loadDiscoveries, DISCOVERY_KIND_LABELS, type DiscoveryRecord } from '@/lib/discoveries'
import { getEpisodeLink } from '@/lib/discovery-prompts'
import { trackDiscovery } from '@/lib/posthog/discovery-events'

// A reason to return that is not a streak: the line the user kept last time,
// offered back in the language of "you thought this then — still close?".
export function LastThought() {
  const [record, setRecord] = useState<DiscoveryRecord | null>(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const all = loadDiscoveries()
    // Browser-only records must be read after hydration to match server markup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecord(all[0] ?? null)
    setCount(all.length)
  }, [])

  if (!record) return null
  const link = getEpisodeLink(record.episode)

  return (
    <section aria-labelledby="last-thought-heading" className="mt-2 border-y border-[#88704b]/30 py-6">
      <p className="text-[10px] tracking-[0.22em] text-muted">지난번에 남긴 {DISCOVERY_KIND_LABELS[record.kind]}</p>
      <div className="mt-3 flex items-start gap-4">
        {link && (link.image ? (
          <Image src={link.image} alt="" width={1536} height={1024} className="mt-1 h-16 w-24 flex-none object-cover" />
        ) : (
          <span aria-hidden="true" className="mt-1 flex h-16 w-24 flex-none items-center justify-center" style={{ backgroundColor: `${link.accent}14` }}>
            <span className="font-serif text-2xl" style={{ color: link.accent }}>{link.symbol}</span>
          </span>
        ))}
        <blockquote className="font-serif text-lg leading-8 text-[#29372f]">{record.text}</blockquote>
      </div>
      <p id="last-thought-heading" className="mt-3 text-sm leading-7 text-muted">그때는 이렇게 생각했어요. 지금도 비슷한가요?</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-5">
        {link && (
          <Link
            href={link.path}
            prefetch={false}
            onClick={() => trackDiscovery('home_recall_clicked', { episode: record.episode })}
            className="inline-flex min-h-11 items-center text-xs underline underline-offset-4"
          >
            {link.label} 다시 만나기 →
          </Link>
        )}
        <Link href="/thoughts" prefetch={false} className="inline-flex min-h-11 items-center text-xs text-muted underline underline-offset-4">
          남긴 한 줄{count > 1 ? ` ${count}개` : ''} 모두 보기
        </Link>
      </div>
    </section>
  )
}
