import type { Metadata } from 'next'
import { PromiseReflection } from '@/components/practice/promise-reflection'
import { RelatedPractices } from '@/components/practice/related-practices'

export const metadata: Metadata = {
  title: '기게스의 반지 — 아무도 보지 않아도 약속을 지킬 이유가 있을까?',
  description: '기게스의 반지 뜻과 플라톤 『국가』 속 글라우콘의 도전, 정의는 그 자체로 좋은가라는 질문을 정리하고 짧은 체험으로 직접 겪어보세요. 로그인 없이 시작하는 철학 입문.',
  alternates: { canonical: '/practice/promise' },
  openGraph: { title: '아무도 보지 않는다면', description: '반지를 끼면 아무도 나를 볼 수 없습니다. 그래도 약속을 지킬 이유가 있을까요?', url: '/practice/promise', images: ['/cards/promise'] },
  twitter: { card: 'summary_large_image', title: '아무도 보지 않는다면 — 기게스의 반지', description: '플라톤의 생각 실험을 짧은 체험으로.', images: ['/cards/promise'] },
}

const FAQ = [
  { q: '기게스의 반지 뜻이 무엇인가요?', a: '아무도 보지 않아도 정의로울 이유가 있는지를 묻는 플라톤 『국가』 2권의 생각 실험입니다. 투명해지는 반지를 얻은 목동 기게스가 벌받지 않는 위치에서 어떤 선택을 하는지를 통해, 정의가 그 자체로 좋은 것인지 아니면 벌과 평판을 피하기 위한 타협인지를 묻습니다.' },
  { q: '기게스는 반지로 무엇을 했나요?', a: '리디아의 목동 기게스는 지진으로 갈라진 땅속에서 금반지를 발견하고, 반지를 돌리면 모습이 사라진다는 것을 알게 됩니다. 그는 왕궁에 들어가 왕비와 공모해 왕을 죽이고 왕위를 차지합니다. 글라우콘은 이 이야기로 묻습니다. 누구든 같은 반지를 손에 넣으면 다르게 행동할 수 있을까.' },
  { q: '소크라테스는 어떻게 답했나요?', a: '『국가』의 나머지 부분이 이 도전에 대한 긴 응답입니다. 소크라테스는 정의를 영혼의 질서로 설명하며, 정의로운 삶이 결과와 무관하게 좋은 삶 자체에 속한다고 답하려 합니다. 그 대답이 충분한지는 이천 년 넘게 논의되어 왔고 지금도 열려 있습니다.' },
  { q: '생각이 바뀌어야 하나요?', a: '아니요. 처음 생각이 그대로여도 괜찮아요. 내가 약속을 지키는 이유가 어디에 있었는지 아는 것만으로도 충분합니다. 아직 모르겠다도 좋은 답입니다.' },
]

export default function PromisePage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://philo-web.vercel.app'
  const structured = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: '기게스의 반지 — 아무도 보지 않아도 약속을 지킬 이유가 있을까?', url: `${site}/practice/promise`, inLanguage: 'ko-KR', isAccessibleForFree: true, image: `${site}/explorer/plato-oil-v1.webp` },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '오늘의철학', item: site },
      { '@type': 'ListItem', position: 2, name: '아무도 보지 않는다면', item: `${site}/practice/promise` },
    ] },
    { '@type': 'FAQPage', mainEntity: FAQ.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) },
  ] }
  return (
    <main className="min-h-dvh bg-[#f2f0e9]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <PromiseReflection />
      <section className="mx-auto max-w-3xl border-t border-[#35463d]/20 px-6 py-10 text-[#29372f]" aria-labelledby="promise-about">
        <h2 id="promise-about" className="font-serif text-2xl">보이지 않을 때의 선택은 무엇을 보여줄까</h2>
        <p className="mt-4 text-sm leading-8">『국가』 2권에서 글라우콘은 목동 기게스가 투명해지는 반지를 얻는 이야기를 꺼냅니다. 누구든 벌받지 않는다면 정의로울 이유가 없다는 도전이에요. 이 체험은 그 질문을 정답 없이 직접 겪어보는 짧은 탐구입니다.</p>
        <h3 className="mt-6 font-serif text-lg">기게스는 어떤 선택을 했나요?</h3>
        <p className="mt-3 text-sm leading-8">리디아의 목동 기게스는 지진으로 갈라진 땅속에서 금반지를 발견하고, 반지를 돌리면 모습이 사라진다는 것을 알게 됩니다. 그는 왕궁에 들어가 왕비와 공모해 왕을 죽이고 왕위를 차지합니다. 글라우콘은 여기서 멈추지 않고 묻습니다. 정의로운 사람에게도 같은 반지를 준다면, 그는 다르게 행동할 수 있을까. 벌도 평판도 사라진 자리에서 정의는 무엇으로 남는가.</p>
        <h3 className="mt-6 font-serif text-lg">소크라테스는 어떻게 답했나요?</h3>
        <p className="mt-3 text-sm leading-8">『국가』의 나머지 부분이 이 도전에 대한 긴 응답입니다. 소크라테스는 정의를 영혼의 질서로 설명하며, 정의로운 삶이 결과와 무관하게 좋은 삶 자체에 속한다고 답하려 합니다. 그 대답이 충분한지는 이천 년 넘게 논의되어 왔고 지금도 열려 있습니다. 익명의 공간이 일상이 된 지금, 반지의 질문은 더 가까이에 있습니다.</p>
        <h3 className="mt-6 font-serif text-lg">생각이 바뀌어야 하나요?</h3>
        <p className="mt-3 text-sm leading-8">아니요. 처음 생각이 그대로여도 괜찮아요. 내가 약속을 지키는 이유가 어디에 있었는지 아는 것만으로도 충분합니다. ‘아직 모르겠다’도 좋은 답입니다.</p>
        <h3 className="mt-6 font-serif text-lg">로그인이나 저장이 필요한가요?</h3>
        <p className="mt-3 text-sm leading-8">필요하지 않습니다. 끝에서 원한다면 남은 한 줄 하나만 이 브라우저에 저장할 수 있고, 다른 기기와 동기화되지 않습니다.</p>
      </section>
      <RelatedPractices current="promise" />
    </main>
  )
}
