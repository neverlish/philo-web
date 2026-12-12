import type { Metadata } from 'next'
import { PromiseReflection } from '@/components/practice/promise-reflection'

export const metadata: Metadata = {
  title: '아무도 보지 않는다면 — 기게스의 반지 철학 탐구',
  description: '아무도 보지 않아도 약속을 지킬 이유가 있을까? 플라톤 『국가』 2권의 생각 실험을 짧은 체험으로. 로그인 없이, 고백 없이 시작하는 철학 입문.',
  alternates: { canonical: '/practice/promise' },
  openGraph: { title: '아무도 보지 않는다면', description: '반지를 끼면 아무도 나를 볼 수 없습니다. 그래도 약속을 지킬 이유가 있을까요?', url: '/practice/promise', images: ['/explorer/plato-oil-v1.webp'] },
  twitter: { card: 'summary_large_image', title: '아무도 보지 않는다면 — 기게스의 반지', description: '플라톤의 생각 실험을 짧은 체험으로.', images: ['/explorer/plato-oil-v1.webp'] },
}

export default function PromisePage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://philo-web.vercel.app'
  const structured = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: '아무도 보지 않는다면 — 기게스의 반지 철학 탐구', url: `${site}/practice/promise`, inLanguage: 'ko-KR', isAccessibleForFree: true, image: `${site}/explorer/plato-oil-v1.webp` },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '오늘의철학', item: site },
      { '@type': 'ListItem', position: 2, name: '아무도 보지 않는다면', item: `${site}/practice/promise` },
    ] },
  ] }
  return (
    <main className="min-h-dvh bg-[#f2f0e9]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <PromiseReflection />
      <section className="mx-auto max-w-3xl border-t border-[#35463d]/20 px-6 py-10 text-[#29372f]" aria-labelledby="promise-about">
        <h2 id="promise-about" className="font-serif text-2xl">보이지 않을 때의 선택은 무엇을 보여줄까</h2>
        <p className="mt-4 text-sm leading-8">『국가』 2권에서 글라우콘은 목동 기게스가 투명해지는 반지를 얻는 이야기를 꺼냅니다. 누구든 벌받지 않는다면 정의로울 이유가 없다는 도전이에요. 이 체험은 그 질문을 정답 없이 직접 겪어보는 짧은 탐구입니다.</p>
        <h3 className="mt-6 font-serif text-lg">생각이 바뀌어야 하나요?</h3>
        <p className="mt-3 text-sm leading-8">아니요. 처음 생각이 그대로여도 괜찮아요. 내가 약속을 지키는 이유가 어디에 있었는지 아는 것만으로도 충분합니다. ‘아직 모르겠다’도 좋은 답입니다.</p>
        <h3 className="mt-6 font-serif text-lg">로그인이나 저장이 필요한가요?</h3>
        <p className="mt-3 text-sm leading-8">필요하지 않습니다. 끝에서 원한다면 남은 한 줄 하나만 이 브라우저에 저장할 수 있고, 다른 기기와 동기화되지 않습니다.</p>
      </section>
    </main>
  )
}
