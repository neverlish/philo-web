'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useId, useRef, useState } from 'react'
import { DiscoveryCard } from '@/components/discovery/discovery-card'
import { trackPractice } from '@/lib/posthog/practice-events'

const button = 'min-h-11 border border-[#35463d] px-5 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-40'
const field = 'mt-3 block min-h-28 w-full border border-[#35463d]/35 bg-[#faf9f5] p-4 text-base leading-7 focus-visible:outline-2 focus-visible:outline-[#35463d]'

const FIRST_THOUGHTS = [
  '보는 사람이 없어도 지켜야 한다고 봐요',
  '솔직히 보는 사람이 있기 때문에 지키는 편이에요',
  '약속마다 다를 것 같아요',
  '아직 잘 모르겠어요',
] as const

const REASONS = [
  { key: 'eyes', label: '남에게 보이기 때문에', vanishes: true, note: '반지를 끼면 이 이유는 사라져요. 들키지 않으니까요.' },
  { key: 'cost', label: '벌이나 손해가 두렵기 때문에', vanishes: true, note: '이것도 반지 앞에서는 힘을 잃어요. 벌어질 일이 없으니까요.' },
  { key: 'self', label: '그런 사람으로 살고 싶기 때문에', vanishes: false, note: '이 이유는 반지를 껴도 남을까요? 아무도 모르는 선택이 나를 만든다면요.' },
  { key: 'bond', label: '상대와의 관계 자체가 소중하기 때문에', vanishes: false, note: '상대가 모른다고 해도, 약속을 어기는 내가 관계 안에 있다면요.' },
] as const

// A curiosity-type exploration that needs no confession: Glaucon's challenge
// from Plato's Republic II, rebuilt as a short interactive thought experiment.
export function PromiseReflection() {
  const id = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const [step, setStep] = useState(0)
  const [firstThought, setFirstThought] = useState<number | null>(null)
  const [firstNote, setFirstNote] = useState('')
  const [reasons, setReasons] = useState<string[]>([])
  const [after, setAfter] = useState('')
  const started = useRef(false)
  const milestones = useRef(new Set<string>())

  function go(next: number) {
    setStep(next)
    requestAnimationFrame(() => heading.current?.focus())
  }
  function milestone(event: 'promise_practice_started' | 'promise_practice_reasons_explored' | 'promise_practice_compared') {
    if (!milestones.current.has(event)) {
      milestones.current.add(event)
      trackPractice(event)
    }
  }
  function toggleReason(key: string) {
    setReasons(current => current.includes(key) ? current.filter(k => k !== key) : [...current, key])
    if (!started.current) { started.current = true }
  }

  const chosen = REASONS.filter(r => reasons.includes(r.key))
  const vanished = chosen.filter(r => r.vanishes)
  const remaining = chosen.filter(r => !r.vanishes)
  const titles = [
    '아무도 보지 않는다면',
    '먼저, 내 첫 생각은요?',
    '나는 어떤 이유로 지키고 있었나요?',
    '반지를 끼면, 무엇이 남나요?',
    '처음과 지금을 나란히',
  ]

  return (
    <section className="ph-no-capture ph-mask mx-auto max-w-3xl px-6 py-12 text-[#29372f]" data-private>
      <Link href="/" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">← 오늘의철학</Link>
      <p className="mb-3 mt-8 text-xs tracking-widest">호기심으로 시작하는 질문 · {step === 0 ? '한 가지 상상에서 시작하기' : `${step} / 4`}</p>
      <h1 ref={heading} tabIndex={-1} className="mb-6 font-serif text-3xl leading-relaxed focus:outline-none sm:text-4xl">{titles[step]}</h1>

      {step === 0 && <>
        <figure className="mb-6">
          <Image src="/explorer/plato-oil-v1.webp" alt="어두운 벽에 드리워진 그림자. 보이는 것과 보이지 않는 것 사이를 상상하게 하는 회화" width={1536} height={1024} sizes="(max-width: 768px) calc(100vw - 48px), 672px" preload className="h-auto w-full" />
          <figcaption className="mt-2 text-right text-[10px] text-muted">보이는 것과 보이지 않는 것 · AI 생성 상상화</figcaption>
        </figure>
        <p className="text-base leading-8">낡은 반지 하나를 손에 넣었다고 상상해보세요. 이 반지를 끼면 <strong className="font-normal">아무도 나를 볼 수 없습니다.</strong> 무엇을 해도 들키지 않아요.</p>
        <p className="mt-4 text-base leading-8">플라톤의 『국가』 2권에서 글라우콘이 던지는 생각 실험입니다. 그는 물었어요. <strong className="font-normal">아무도 보지 않아도, 약속을 지킬 이유가 있을까?</strong></p>
        <p className="mt-4 text-sm leading-7 text-muted">고백이 아니라 상상이에요. 실제 내 이야기를 적지 않아도, 적지 않고 생각만 해도 괜찮습니다. 정답을 맞히는 자리도 아니에요.</p>
        <button className={`${button} mt-8 bg-[#35463d] text-white`} onClick={() => { milestone('promise_practice_started'); go(1) }}>반지를 손에 넣기</button>
      </>}

      {step === 1 && <>
        <p className="mb-5 text-sm leading-8">반지가 손에 있다고 치고, 머릿속에 제일 먼저 뜬 생각에 가까운 것을 골라보세요.</p>
        <div className="space-y-3">
          {FIRST_THOUGHTS.map((text, index) => (
            <button key={text} type="button" aria-pressed={firstThought === index} onClick={() => setFirstThought(index)}
              className={`w-full border px-5 py-4 text-left text-sm leading-7 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${firstThought === index ? 'border-[#35463d] bg-[#35463d]/10' : 'border-[#35463d]/30 hover:bg-[#35463d]/5'}`}>
              {text}
            </button>
          ))}
        </div>
        <label htmlFor={`${id}-first`} className="mt-6 block text-sm">다른 생각이라면 · 선택 입력</label>
        <textarea id={`${id}-first`} className={field} maxLength={300} value={firstNote} onChange={e => setFirstNote(e.target.value)} placeholder="적지 않아도 괜찮아요." />
        <button className={`${button} mt-6`} disabled={firstThought === null && !firstNote.trim()} onClick={() => go(2)}>내가 지키는 이유 살펴보기</button>
      </>}

      {step === 2 && <>
        <p className="mb-5 text-sm leading-8">약속을 지키는 이유는 한 가지가 아니에요. 평소의 나에게 해당한다고 느껴지는 것을 모두 골라보세요.</p>
        <div className="flex flex-wrap gap-2">
          {REASONS.map(reason => (
            <button key={reason.key} type="button" aria-pressed={reasons.includes(reason.key)} onClick={() => toggleReason(reason.key)}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${reasons.includes(reason.key) ? 'border-[#35463d] bg-[#35463d] text-white' : 'border-[#35463d]/40 hover:bg-[#35463d]/5'}`}>
              {reason.label}
            </button>
          ))}
        </div>
        <button className={`${button} mt-8`} disabled={reasons.length === 0} onClick={() => { milestone('promise_practice_reasons_explored'); go(3) }}>반지를 끼워보기</button>
      </>}

      {step === 3 && <>
        <p className="mb-6 text-sm leading-8">반지를 꼈어요. 아무도 나를 볼 수 없고, 무엇을 해도 들키지 않습니다. 고른 이유들을 하나씩 살펴볼까요?</p>
        {vanished.length > 0 && (
          <div className="mb-6 border-l-2 border-[#9b9377] pl-5">
            <p className="text-xs tracking-widest text-muted">반지 앞에서 사라지는 이유</p>
            {vanished.map(reason => <p key={reason.key} className="mt-3 text-sm leading-7"><strong className="font-normal">{reason.label}</strong> — {reason.note}</p>)}
          </div>
        )}
        {remaining.length > 0 ? (
          <div className="border-l-2 border-[#35463d] pl-5">
            <p className="text-xs tracking-widest text-muted">그래도 남는 이유</p>
            {remaining.map(reason => <p key={reason.key} className="mt-3 text-sm leading-7"><strong className="font-normal">{reason.label}</strong> — {reason.note}</p>)}
          </div>
        ) : (
          <p className="text-sm leading-8">고른 이유가 모두 반지 앞에서 사라진다면 — 글라우콘의 질문은 바로 그 지점이에요. 보이지 않을 때 우리에게 약속을 지킬 이유가 남는지.</p>
        )}
        <button className={`${button} mt-8`} onClick={() => { milestone('promise_practice_compared'); go(4) }}>처음 생각과 비교하기</button>
      </>}

      {step === 4 && <>
        <div className="mb-8 grid gap-5 border-y border-[#35463d]/20 py-6 sm:grid-cols-2">
          <div>
            <p className="text-xs tracking-widest">처음의 생각</p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">{firstThought !== null ? FIRST_THOUGHTS[firstThought] : firstNote || '적지 않고 생각했어요.'}</p>
          </div>
          <div>
            <p className="text-xs tracking-widest">반지를 끼운 뒤</p>
            <p className="mt-2 text-sm leading-7">{remaining.length > 0 ? `남는 이유가 있었어요: ${remaining.map(r => r.label).join(', ')}` : '사라지는 이유만 남았거나, 아직 잘 모르겠어요.'}</p>
          </div>
        </div>
        <label htmlFor={`${id}-after`} className="text-sm">지금의 생각 · 선택 입력</label>
        <textarea id={`${id}-after`} className={field} maxLength={300} value={after} onChange={e => setAfter(e.target.value)} placeholder="생각이 그대로여도 괜찮아요. 그 이유가 더 분명해졌나요?" />
        <DiscoveryCard episode="promise" />
      </>}

      {step > 0 && <button className={`${button} mr-3 mt-6`} onClick={() => go(step - 1)}>이전으로</button>}

      <div className="mt-8 border-t border-[#35463d]/20 pt-6">
        <p className="mb-3 text-xs leading-6">철학적 바탕: 플라톤 『국가』 2권에서 글라우콘이 기게스의 반지 이야기로 던지는 질문. 장면과 선택지는 입문용 재구성이며 원전의 직접 인용이나 정답 판정이 아닙니다.</p>
        <p className="text-xs leading-6">선택과 입력은 이 화면에만 남고 새로고침하면 사라져요. 서버나 AI로 보내지 않고, 선택 내용은 분석 이벤트에 포함하지 않습니다.</p>
        <nav aria-label="이어서 볼 철학" className="mt-5 flex flex-wrap gap-5 text-sm underline underline-offset-4">
          <Link href="/explore/plato">같은 책의 다른 질문 · 동굴의 비유</Link>
          <Link href="/practice/friendship">친구에게 화가 난 날</Link>
          <Link href="/thoughts">남긴 한 줄 보기</Link>
        </nav>
      </div>
    </section>
  )
}
