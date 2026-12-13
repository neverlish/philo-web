import type { Metadata } from 'next'
import { TheseusReflection } from '@/components/practice/theseus-reflection'

export const metadata: Metadata = {
  title: '모든 판자가 바뀐 배는 — 테세우스의 배 철학 탐구',
  description: '모든 부분이 바뀌어도 같은 것일까? 테세우스의 배 생각 실험을 짧은 체험으로. 로그인 없이, 고백 없이 시작하는 철학 입문.',
  alternates: { canonical: '/practice/theseus' },
  openGraph: { title: '모든 판자가 바뀐 배는', description: '판자가 모두 바뀐 배는 아직도 테세우스의 배일까요? 이천 년 된 질문을 직접 겪어보세요.', url: '/practice/theseus', images: ['/explorer/theseus-ship-pd.webp'] },
  twitter: { card: 'summary_large_image', title: '모든 판자가 바뀐 배는 — 테세우스의 배', description: '이천 년 된 질문을 짧은 체험으로.', images: ['/explorer/theseus-ship-pd.webp'] },
}

export default function TheseusPage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://philo-web.vercel.app'
  const structured = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: '모든 판자가 바뀐 배는 — 테세우스의 배 철학 탐구', url: `${site}/practice/theseus`, inLanguage: 'ko-KR', isAccessibleForFree: true, image: `${site}/explorer/theseus-ship-pd.webp` },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '오늘의철학', item: site },
      { '@type': 'ListItem', position: 2, name: '모든 판자가 바뀐 배는', item: `${site}/practice/theseus` },
    ] },
  ] }
  return (
    <main className="min-h-dvh bg-[#f2f0e9]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <TheseusReflection />
      <section className="mx-auto max-w-3xl border-t border-[#35463d]/20 px-6 py-10 text-[#29372f]" aria-labelledby="theseus-about">
        <h2 id="theseus-about" className="font-serif text-2xl">무엇이 어떤 것을 같은 것으로 만드는가</h2>
        <p className="mt-4 text-sm leading-8">플루타르코스의 『영웅전』에 전하는 이야기에서, 아테네 사람들은 테세우스의 배를 보존하며 썩은 판자를 계속 새것으로 갈았습니다. 판자가 모두 바뀐 뒤에도 그 배는 테세우스의 배일까요? 토마스 홉스는 여기에 질문을 하나 더했습니다. 바꿔 낸 낡은 판자를 모아 배를 다시 조립했다면, 어느 쪽이 진짜인가요?</p>
        <h3 className="mt-6 font-serif text-lg">이것이 왜 나의 문제인가요?</h3>
        <p className="mt-3 text-sm leading-8">몸의 세포는 몇 년이면 대부분 바뀌고, 생각과 기억도 조금씩 달라집니다. 그래도 우리는 자신을 같은 사람이라고 여깁니다. 무엇이 이어져야 같은 것인가라는 이 오래된 질문은, 나를 나로 만드는 것이 무엇인지를 묻는 질문으로 이어집니다.</p>
        <h3 className="mt-6 font-serif text-lg">로그인이나 저장이 필요한가요?</h3>
        <p className="mt-3 text-sm leading-8">필요하지 않습니다. 끝에서 원한다면 남은 한 줄 하나만 이 브라우저에 저장할 수 있고, 다른 기기와 동기화되지 않습니다.</p>
      </section>
    </main>
  )
}
