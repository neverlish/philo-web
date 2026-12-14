import type { Metadata } from 'next'
import { RecurrenceReflection } from '@/components/practice/recurrence-reflection'
import { RelatedPractices } from '@/components/practice/related-practices'

export const metadata: Metadata = {
  title: '영원회귀 뜻 — 이 삶이 영원히 반복된다면? 니체의 질문',
  description: '니체 영원회귀의 뜻과 『즐거운 학문』 속 악마의 제안, 아모르 파티와의 연결을 정리하고 짧은 체험으로 직접 겪어보세요. 로그인 없이 시작하는 철학 입문.',
  alternates: { canonical: '/practice/recurrence' },
  openGraph: { title: '이 삶이 영원히 반복된다면', description: '니체가 가장 무거운 무게라 부른 질문을 직접 겪어보세요.', url: '/practice/recurrence', images: ['/cards/recurrence'] },
  twitter: { card: 'summary_large_image', title: '이 삶이 영원히 반복된다면 — 니체 영원회귀', description: '니체의 생각 실험을 짧은 체험으로.', images: ['/cards/recurrence'] },
}

const FAQ = [
  { q: '영원회귀 뜻이 무엇인가요?', a: '지금 이 삶을 모든 순간 그대로 영원히 다시 살게 된다면 어떻게 받아들일 것인가를 묻는 니체의 생각 실험입니다. 『즐거운 학문』 341절에서 악마가 고하는 상상으로 등장하며, 니체는 이것을 가장 무거운 무게라 불렀습니다. 미래에 대한 예언이 아니라 지금의 삶을 비추는 잣대로 제시된 질문입니다.' },
  { q: '아모르 파티와 무슨 관련이 있나요?', a: '아모르 파티는 운명을 사랑하라는 니체의 태도입니다. 일어난 일을 견디는 것을 넘어, 바꾸고 싶지 않다고 말할 수 있는가를 묻습니다. 영원회귀는 그 태도를 시험하는 극단의 질문입니다. 이 삶이 그대로 반복되어도 좋다고 말할 수 있다면, 삶을 통째로 긍정한 것이 되기 때문입니다.' },
  { q: '윤회와는 다른가요?', a: '다릅니다. 인도 사상의 윤회가 다른 생으로의 환생이라면, 영원회귀는 이 삶 그대로의 반복입니다. 니체가 우주의 실제 순환을 주장했는지는 해석이 나뉘지만, 많은 독해는 이것을 예언이 아니라 반복해도 좋을 삶을 살고 있는지 재는 잣대로 읽습니다.' },
  { q: '고통을 찬양하라는 뜻인가요?', a: '아닙니다. 아픈 순간을 지우면 그 시간이 만든 것도 함께 간다는 것을 아는 것과, 고통이 좋다고 말하는 것은 다릅니다. 영원회귀는 편집 없이 삶을 통째로 긍정할 수 있는지를 묻는 질문이고, 그래서 반복해도 좋을 하루를 어떻게 살지에 대한 실천의 잣대가 됩니다.' },
]

export default function RecurrencePage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://philo-web.vercel.app'
  const structured = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: '영원회귀 뜻 — 이 삶이 영원히 반복된다면? 니체의 질문', url: `${site}/practice/recurrence`, inLanguage: 'ko-KR', isAccessibleForFree: true, image: `${site}/explorer/friedrich-wanderer-pd.webp` },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '오늘의철학', item: site },
      { '@type': 'ListItem', position: 2, name: '이 삶이 영원히 반복된다면', item: `${site}/practice/recurrence` },
    ] },
    { '@type': 'FAQPage', mainEntity: FAQ.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) },
  ] }
  return (
    <main className="min-h-dvh bg-[#f2f0e9]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <RecurrenceReflection />
      <section className="mx-auto max-w-3xl border-t border-[#35463d]/20 px-6 py-10 text-[#29372f]" aria-labelledby="recurrence-about">
        <h2 id="recurrence-about" className="font-serif text-2xl">가장 무거운 무게라는 질문</h2>
        <p className="mt-4 text-sm leading-8">니체는 『즐거운 학문』 341절에서 악마의 상상을 제시합니다. 이 삶을 모든 순간 그대로 영원히 반복해서 살게 된다면, 당신은 어떻게 반응할 것인가. 주저앉을 것인가, 아니면 한 번 더라고 답할 것인가. 이 질문은 미래의 예언이 아니라 지금의 삶을 비추는 잣대입니다.</p>
        <h3 className="mt-6 font-serif text-lg">아모르 파티와는 어떻게 이어지나요?</h3>
        <p className="mt-3 text-sm leading-8">니체는 이 상상을 아모르 파티, 운명을 사랑하라는 태도로 잇습니다. 일어난 일을 견디는 것을 넘어 바꾸고 싶지 않다고 말할 수 있는가. 영원회귀는 그 태도를 시험하는 극단의 질문입니다. 이 삶이 그대로 반복되어도 좋다고 말할 수 있다면, 그 사람은 삶을 통째로 긍정한 셈이기 때문입니다.</p>
        <h3 className="mt-6 font-serif text-lg">윤회와는 다른가요?</h3>
        <p className="mt-3 text-sm leading-8">다릅니다. 인도 사상의 윤회가 다른 생으로의 환생이라면, 영원회귀는 이 삶 그대로의 반복입니다. 비우고 싶은 순간도, 다시 만나고 싶은 순간도 모두 포함됩니다. 니체가 우주의 실제 순환을 주장했는지는 해석이 나뉘지만, 많은 독해는 이것을 예언이 아니라 잣대로 읽습니다. 반복해도 좋을 삶을 살고 있는가라는 질문으로 오늘을 재는 것입니다.</p>
        <h3 className="mt-6 font-serif text-lg">고통을 찬양하라는 뜻인가요?</h3>
        <p className="mt-3 text-sm leading-8">아닙니다. 아픈 순간을 지우면 그 시간이 만든 것도 함께 간다는 것을 아는 것과, 고통이 좋다고 말하는 것은 다릅니다. 영원회귀는 편집 없이 삶을 통째로 긍정할 수 있는지를 묻는 질문이고, 그래서 반복해도 좋을 하루를 어떻게 살지에 대한 실천의 잣대가 됩니다.</p>
        <h3 className="mt-6 font-serif text-lg">로그인이나 저장이 필요한가요?</h3>
        <p className="mt-3 text-sm leading-8">필요하지 않습니다. 끝에서 원한다면 남은 한 줄 하나만 이 브라우저에 저장할 수 있고, 다른 기기와 동기화되지 않습니다.</p>
      </section>
      <RelatedPractices current="recurrence" />
    </main>
  )
}
