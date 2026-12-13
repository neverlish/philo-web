'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { getFeaturedQuestion } from '@/lib/featured-question'
import { getTodayKST } from '@/lib/date'
import { trackExplorer } from '@/lib/posthog/explorer-events'
import { trackHomePractice } from '@/lib/posthog/home-practice-events'

// The front door for a first visit: one curiosity question that needs
// no login, no confession, and no correct answer.
export function FeaturedQuestion({ serverDate }: { serverDate?: string }) {
  const [featured, setFeatured] = useState(() => getFeaturedQuestion(serverDate ?? getTodayKST()))
  useEffect(() => {
    // The server-rendered date can be stale on a statically generated page or across midnight KST.
    const today = getFeaturedQuestion(getTodayKST())
    // Re-checking the day after hydration can only change anything across midnight KST or on stale static markup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFeatured(current => current.episode === today.episode ? current : today)
  }, [])
  const href = featured.path
  return (
    <section aria-labelledby="featured-question-heading" className="pt-6 pb-2 text-[#29372f]">
      <p className="mb-4 text-[10px] tracking-[0.22em] text-muted">오늘의철학 · 오늘의 질문</p>
      <h1 id="featured-question-heading" className="font-serif text-[30px] leading-[1.65] tracking-tight break-keep">{featured.question}</h1>
      <p className="mt-4 text-sm leading-7 text-muted">
        {featured.hook}.<br />정답을 맞히지 않아도, 고민을 말하지 않아도 괜찮아요.
      </p>
      <Link
        href={href}
        prefetch={false}
        onClick={() => {
          if (featured.episode === 'promise' || featured.episode === 'theseus' || featured.episode === 'recurrence') trackHomePractice('home_practice_opened', featured.episode)
          else trackExplorer('explorer_entry_clicked', featured.episode, { source: 'home' })
        }}
        className="group mt-6 block border border-[#35463d]/20 bg-[#eeece3] p-3 focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <figure>
          <Image src={featured.image} alt={featured.alt} width={featured.imageWidth} height={featured.imageHeight} sizes="(max-width: 448px) calc(100vw - 74px), 374px" preload className="h-auto w-full" />
          <figcaption className="mt-2 text-right text-[10px] text-muted">{featured.credit}</figcaption>
        </figure>
        <span className="mt-4 flex min-h-12 items-center justify-between gap-3 bg-[#35463d] px-4 py-3 text-sm text-[#faf9f5] transition-colors group-hover:bg-[#29372f]">
          이 질문에서 시작하기 <span aria-hidden="true">→</span>
        </span>
        <span className="mt-3 block px-1 pb-1 text-[11px] leading-6 text-muted">몇 분이면 충분해요 · 로그인 없이 · 끝에서 남은 것 하나를 가져갈 수 있어요</span>
      </Link>
      <Link
        href="/explore"
        prefetch={false}
        onClick={() => trackExplorer('explorer_entry_clicked', 'index', { source: 'home' })}
        className="mt-4 inline-flex min-h-11 items-center text-xs underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        다른 질문 둘러보기 →
      </Link>
    </section>
  )
}
