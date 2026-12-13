'use client'

import Image from 'next/image'
import Link from 'next/link'
import { EXPLORER_PAGES, type ExplorerSlug } from '@/lib/explorer/pages'
import { usePostHog } from 'posthog-js/react'
import { trackExplorer } from '@/lib/posthog/explorer-events'

type Invitation = { question: string; action: string; detail: string; path: string; image?: string }

const invitations: Record<string, Invitation> = {
  plato: { question: '그림자 너머에는 무엇이 있을까요?', action: '플라톤의 동굴로 들어가기', detail: '다섯 장면을 따라 시선을 돌려보세요.', path: '/explore/plato', image: '/explorer/plato-oil-v1.webp' },
  aristotle: { question: '같은 말도, 상황이 달라지면요?', action: '아리스토텔레스의 중용 체험하기', detail: '한마디를 고르고, 상황만 바꿔보세요.', path: '/explore/aristotle', image: '/explorer/aristotle-oil-v1.webp' },
  descartes: { question: '모든 것을 의심해도 남는 것은?', action: '데카르트의 방으로 들어가기', detail: '창문과 컵, 노트에서 생각을 시작해보세요.', path: '/explore/descartes', image: '/explorer/descartes-oil-v1.webp' },
  epictetus: { question: '무엇이 내 선택이고, 무엇이 아닐까?', action: '통제할 수 있는 것 나누기 연습', detail: '걱정을 두 칸으로 나눠보는 3분의 연습.', path: '/practice/control' },
  nietzsche: { question: '이 삶이 영원히 반복된다면?', action: '영원회귀 생각 실험', detail: '니체가 가장 무거운 무게라 부른 질문을 직접 겪어보세요.', path: '/practice/recurrence' },
}

export function PhilosopherExperienceLink({ slug }: { slug: string }) {
  const posthog = usePostHog()
  if (!Object.hasOwn(invitations, slug)) return null
  const invitation = invitations[slug]
  return (
    <aside aria-label="이 철학자의 생각 체험하기" className="mb-9 border-y border-[#9A7C48]/40 bg-[#eee4cd]/30 py-6">
      <p className="mb-4 text-[11px] tracking-widest text-muted">읽은 생각 속으로 · 로그인 없이</p>
      <Link href={invitation.path} prefetch={false}
        onClick={() => {
          if (Object.hasOwn(EXPLORER_PAGES, slug)) trackExplorer('explorer_entry_clicked', slug as ExplorerSlug, { source: 'philosopher', philosopher: slug })
          else posthog?.capture('philosopher_episode_link_clicked', { philosopher: slug, destination: invitation.path })
        }}
        className="group flex items-center gap-5 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A7C48]">
        {invitation.image && <Image src={invitation.image} alt="" width={80} height={108}
          sizes="80px" className="h-[108px] w-20 shrink-0 rounded-t-[40px] border border-[#9A7C48]/50 object-cover object-[73%_28%] p-1" />}
        <div className="min-w-0">
          <h2 className="font-serif text-xl leading-8 text-foreground">{invitation.question}</h2>
          <p className="mt-2 text-xs leading-6 text-muted">{invitation.detail}</p>
          <p className="mt-3 text-xs leading-6 text-primary-readable underline underline-offset-4">{invitation.action} <span aria-hidden="true">→</span></p>
        </div>
      </Link>
      {invitation.image && <p className="mt-3 text-[10px] leading-5 text-muted">초상은 AI로 재구성한 역사적 상상화입니다.</p>}
    </aside>
  )
}
