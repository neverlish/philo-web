import Link from 'next/link'

type RelatedLink = { href: string; title: string; note: string }

// 에피소드 간 내부 링크. 검색엔진의 페이지 발견·주제 연결과
// 실제 방문자의 다음 탐구를 함께 돕는다.
const LINKS: Record<string, RelatedLink[]> = {
  promise: [
    { href: '/practice/theseus', title: '모든 판자가 바뀐 배는', note: '무엇이 어떤 것을 같은 것으로 만드는가' },
    { href: '/practice/recurrence', title: '이 삶이 영원히 반복된다면', note: '니체가 가장 무거운 무게라 부른 질문' },
    { href: '/explore/plato', title: '플라톤 동굴의 비유', note: '같은 철학자의 다른 장면을 그림으로' },
  ],
  theseus: [
    { href: '/practice/promise', title: '아무도 보지 않는다면', note: '기게스의 반지가 묻는 정의의 이유' },
    { href: '/practice/recurrence', title: '이 삶이 영원히 반복된다면', note: '니체가 가장 무거운 무게라 부른 질문' },
    { href: '/explore', title: '철학자의 방', note: '세 철학자의 생각을 그림과 체험으로' },
  ],
  recurrence: [
    { href: '/practice/promise', title: '아무도 보지 않는다면', note: '기게스의 반지가 묻는 정의의 이유' },
    { href: '/practice/theseus', title: '모든 판자가 바뀐 배는', note: '무엇이 어떤 것을 같은 것으로 만드는가' },
    { href: '/philosopher/nietzsche', title: '니체의 생각들', note: '영원회귀를 남긴 철학자의 맥락' },
  ],
}

export function RelatedPractices({ current }: { current: 'promise' | 'theseus' | 'recurrence' }) {
  const links = LINKS[current]
  return (
    <nav aria-label="다른 철학 탐구" className="mx-auto max-w-3xl border-t border-[#35463d]/20 px-6 py-10">
      <p className="text-xs tracking-widest text-[#6F665E]">다른 질문으로 이어가기</p>
      <ul className="mt-5 space-y-4">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="group block">
              <span className="font-serif text-lg text-[#29372f] transition-colors group-hover:text-[#9A5B38]">{link.title}</span>
              <span className="mt-1 block text-sm text-[#6F665E]">{link.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
