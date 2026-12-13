import type { Metadata } from 'next'
import { RecurrenceReflection } from '@/components/practice/recurrence-reflection'

export const metadata: Metadata = {
  title: '이 삶이 영원히 반복된다면 — 니체 영원회귀 철학 탐구',
  description: '같은 삶을 영원히 다시 산다면 다시 살겠다고 말할 수 있을까? 니체의 영원회귀 생각 실험을 짧은 체험으로. 로그인 없이, 고백 없이 시작하는 철학 입문.',
  alternates: { canonical: '/practice/recurrence' },
  openGraph: { title: '이 삶이 영원히 반복된다면', description: '니체가 가장 무거운 무게라 부른 질문을 직접 겪어보세요.', url: '/practice/recurrence', images: ['/explorer/friedrich-wanderer-pd.webp'] },
  twitter: { card: 'summary_large_image', title: '이 삶이 영원히 반복된다면 — 니체 영원회귀', description: '니체의 생각 실험을 짧은 체험으로.', images: ['/explorer/friedrich-wanderer-pd.webp'] },
}

export default function RecurrencePage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://philo-web.vercel.app'
  const structured = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: '이 삶이 영원히 반복된다면 — 니체 영원회귀 철학 탐구', url: `${site}/practice/recurrence`, inLanguage: 'ko-KR', isAccessibleForFree: true, image: `${site}/explorer/friedrich-wanderer-pd.webp` },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '오늘의철학', item: site },
      { '@type': 'ListItem', position: 2, name: '이 삶이 영원히 반복된다면', item: `${site}/practice/recurrence` },
    ] },
  ] }
  return (
    <main className="min-h-dvh bg-[#f2f0e9]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <RecurrenceReflection />
      <section className="mx-auto max-w-3xl border-t border-[#35463d]/20 px-6 py-10 text-[#29372f]" aria-labelledby="recurrence-about">
        <h2 id="recurrence-about" className="font-serif text-2xl">가장 무거운 무게라는 질문</h2>
        <p className="mt-4 text-sm leading-8">니체는 『즐거운 학문』 341절에서 악마의 상상을 제시합니다. 이 삶을 모든 순간 그대로 영원히 반복해서 살게 된다면, 당신은 어떻게 반응할 것인가. 주저앉을 것인가, 아니면 한 번 더라고 답할 것인가. 이 질문은 미래의 예언이 아니라 지금의 삶을 비추는 잣대입니다.</p>
        <h3 className="mt-6 font-serif text-lg">고통을 찬양하라는 뜻인가요?</h3>
        <p className="mt-3 text-sm leading-8">아닙니다. 아픈 순간을 지우면 그 시간이 만든 것도 함께 간다는 것을 아는 것과, 고통이 좋다고 말하는 것은 다릅니다. 영원회귀는 편집 없이 삶을 통째로 긍정할 수 있는지를 묻는 질문이고, 그래서 반복해도 좋을 하루를 어떻게 살지에 대한 실천의 잣대가 됩니다.</p>
        <h3 className="mt-6 font-serif text-lg">로그인이나 저장이 필요한가요?</h3>
        <p className="mt-3 text-sm leading-8">필요하지 않습니다. 끝에서 원한다면 남은 한 줄 하나만 이 브라우저에 저장할 수 있고, 다른 기기와 동기화되지 않습니다.</p>
      </section>
    </main>
  )
}
