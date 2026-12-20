import type { Metadata } from 'next'
import { Suspense } from 'react'
import { TheseusReflection } from '@/components/practice/theseus-reflection'
import { RelatedPractices } from '@/components/practice/related-practices'

export const metadata: Metadata = {
  title: '테세우스의 배 — 모든 판자가 바뀌어도 같은 배일까?',
  description: '테세우스의 배 뜻과 유래, 철학자들의 답변을 정리하고 홉스의 재조립 문제까지 짧은 체험으로 직접 겪어보세요. 로그인 없이 시작하는 동일성 철학 입문.',
  alternates: { canonical: '/practice/theseus' },
  openGraph: { title: '모든 판자가 바뀐 배는', description: '판자가 모두 바뀐 배는 아직도 테세우스의 배일까요? 이천 년 된 질문을 직접 겪어보세요.', url: '/practice/theseus', images: ['/cards/theseus'] },
  twitter: { card: 'summary_large_image', title: '모든 판자가 바뀐 배는 — 테세우스의 배', description: '이천 년 된 질문을 짧은 체험으로.', images: ['/cards/theseus'] },
}

const FAQ = [
  { q: '테세우스의 배 뜻이 무엇인가요?', a: '부분이 전부 바뀐 물건이 여전히 같은 물건인지를 묻는 고대 그리스의 생각 실험입니다. 아테네인들이 테세우스의 배를 보존하며 썩은 판자를 계속 새것으로 갈았는데, 판자가 모두 바뀐 뒤에도 그 배를 테세우스의 배라고 부를 수 있는지를 묻습니다. 무엇이 어떤 것을 그것이게 하는가, 동일성의 기준을 묻는 문제입니다.' },
  { q: '낡은 판자로 다시 조립한 배는 무엇인가요?', a: '토마스 홉스가 덧붙인 문제입니다. 바꿔 낸 낡은 판자를 모아 배를 다시 조립했다면, 원래 재료로 이루어진 그 배와 지금까지 테세우스의 배로 불려온 배 가운데 어느 쪽이 진짜인가라는 질문입니다. 재료·형태·연속성·이름이라는 서로 다른 기준이 두 척을 다르게 가리키게 만듭니다.' },
  { q: '철학자들은 어떻게 답했나요?', a: '형태와 연속성을 보는 견해는 판자가 한 장씩 바뀌는 동안 형태와 쓰임, 이름이 이어졌으므로 여전히 테세우스의 배라고 답합니다. 재료를 보는 견해는 처음 나무로 이루어진 쪽을 가리킵니다. 현대 철학에서도 물건의 동일성이 무엇에 의존하는지를 두고 논의가 이어지며, 정해진 정답은 없습니다.' },
  { q: '이것이 왜 나의 문제인가요?', a: '몸의 세포는 몇 년이면 대부분 바뀌고, 생각과 기억도 조금씩 달라집니다. 그래도 우리는 자신을 같은 사람이라고 여깁니다. 무엇이 이어져야 같은 것인가라는 이 오래된 질문은, 나를 나로 만드는 것이 무엇인지를 묻는 질문으로 이어집니다.' },
]

export default function TheseusPage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://philo-web.vercel.app'
  const structured = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: '테세우스의 배 — 모든 판자가 바뀌어도 같은 배일까?', url: `${site}/practice/theseus`, inLanguage: 'ko-KR', isAccessibleForFree: true, image: `${site}/explorer/theseus-ship-pd.webp` },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '오늘의철학', item: site },
      { '@type': 'ListItem', position: 2, name: '모든 판자가 바뀐 배는', item: `${site}/practice/theseus` },
    ] },
    { '@type': 'FAQPage', mainEntity: FAQ.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) },
  ] }
  return (
    <main className="min-h-dvh bg-[#f2f0e9]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <Suspense>
        <TheseusReflection />
      </Suspense>
      <section className="mx-auto max-w-3xl border-t border-[#35463d]/20 px-6 py-10 text-[#29372f]" aria-labelledby="theseus-about">
        <h2 id="theseus-about" className="font-serif text-2xl">무엇이 어떤 것을 같은 것으로 만드는가</h2>
        <p className="mt-4 text-sm leading-8">플루타르코스의 『영웅전』에 전하는 이야기에서, 아테네 사람들은 테세우스의 배를 보존하며 썩은 판자를 계속 새것으로 갈았습니다. 판자가 모두 바뀐 뒤에도 그 배는 테세우스의 배일까요? 토마스 홉스는 여기에 질문을 하나 더했습니다. 바꿔 낸 낡은 판자를 모아 배를 다시 조립했다면, 어느 쪽이 진짜인가요?</p>
        <h3 className="mt-6 font-serif text-lg">철학자들은 어떻게 답했나요?</h3>
        <p className="mt-3 text-sm leading-8">형태와 연속성을 보는 견해는 이렇게 답합니다. 판자가 한 장씩 바뀌는 동안 배의 형태와 쓰임, 이름은 이어졌으므로 여전히 테세우스의 배라는 것입니다. 재료를 보는 견해는 다릅니다. 처음 나무로 이루어진 쪽, 재조립된 배를 진짜라고 보는 것입니다. 두 답이 어긋나는 이유는 우리가 평소에 아무 생각 없이 쓰는 &lsquo;같다&rsquo;라는 말이 사실 여러 기준을 섞어 쓰고 있기 때문입니다. 현대 철학에서도 이 문제는 동일성의 문제로 불리며 계속 논의됩니다.</p>
        <h3 className="mt-6 font-serif text-lg">정답이 정해져 있나요?</h3>
        <p className="mt-3 text-sm leading-8">정해진 답은 없습니다. 다만 이 이야기가 이천 년 넘게 남은 이유가 있습니다. 고른 기준에 따라 답이 달라진다는 것, 그래서 중요한 논쟁은 답이 아니라 기준에 관한 것이라는 점을 보여주기 때문입니다. 일상에서도 비슷합니다. 멤버가 모두 바뀐 팀, 간판만 남은 가게, 몇 년 뒤의 나 자신까지.</p>
        <h3 className="mt-6 font-serif text-lg">이것이 왜 나의 문제인가요?</h3>
        <p className="mt-3 text-sm leading-8">몸의 세포는 몇 년이면 대부분 바뀌고, 생각과 기억도 조금씩 달라집니다. 그래도 우리는 자신을 같은 사람이라고 여깁니다. 무엇이 이어져야 같은 것인가라는 이 오래된 질문은, 나를 나로 만드는 것이 무엇인지를 묻는 질문으로 이어집니다.</p>
        <h3 className="mt-6 font-serif text-lg">로그인이나 저장이 필요한가요?</h3>
        <p className="mt-3 text-sm leading-8">필요하지 않습니다. 끝에서 원한다면 남은 한 줄 하나만 이 브라우저에 저장할 수 있고, 다른 기기와 동기화되지 않습니다.</p>
      </section>
      <RelatedPractices current="theseus" />
    </main>
  )
}
