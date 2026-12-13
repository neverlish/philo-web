'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useId, useRef, useState } from 'react'
import { DiscoveryCard } from '@/components/discovery/discovery-card'
import { trackPractice } from '@/lib/posthog/practice-events'

const button = 'min-h-11 border border-[#35463d] px-5 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-40'
const field = 'mt-3 block min-h-28 w-full border border-[#35463d]/35 bg-[#faf9f5] p-4 text-base leading-7 focus-visible:outline-2 focus-visible:outline-[#35463d]'

const FIRST_THOUGHTS = [
  '끔찍해요. 다시는 겪기 싫은 순간이 떠올라요',
  '기쁠 것 같아요. 다시 살고 싶은 순간이 있어요',
  '순간마다 다를 것 같아요',
  '아직 잘 모르겠어요',
] as const

const MOMENTS: readonly { key: string; label: string; note: string }[] = [
  { key: 'regret', label: '후회가 남은 선택들', note: '그 선택들이 없었다면 지금의 판단 기준도 없었을 수 있어요. 후회는 배움이 남긴 흔적이기도 해요.' },
  { key: 'pain', label: '아프거나 힘들었던 시간', note: '그 시간을 견딘 것이 지금의 힘 한 부분이라면요. 아픔을 지우면 그 힘도 함께 갑니다.' },
  { key: 'boredom', label: '의미 없이 흘려보낸 시간', note: '이 항목은 조금 달라요. 비울 수 없는 과거라기보다, 앞으로를 바꾸라는 신호일 수 있어요.' },
  { key: 'shame', label: '부끄러운 나의 모습', note: '부끄러움은 기준을 가졌다는 증거예요. 그 모습을 아는 것이, 다시 그렇게 되지 않을 출발점입니다.' },
]

// A curiosity-type exploration that needs no confession: Nietzsche's eternal
// recurrence from The Gay Science §341, rebuilt as a short interactive thought
// experiment. Not a celebration of pain — a test of whether one's life can be
// affirmed whole, without editing.
export function RecurrenceReflection() {
  const id = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const [step, setStep] = useState(0)
  const [firstThought, setFirstThought] = useState<number | null>(null)
  const [firstNote, setFirstNote] = useState('')
  const [moments, setMoments] = useState<string[]>([])
  const [after, setAfter] = useState('')
  const milestones = useRef(new Set<string>())

  function go(next: number) {
    setStep(next)
    requestAnimationFrame(() => heading.current?.focus())
  }
  function milestone(event: 'recurrence_practice_started' | 'recurrence_practice_moments_explored' | 'recurrence_practice_compared') {
    if (!milestones.current.has(event)) {
      milestones.current.add(event)
      trackPractice(event)
    }
  }
  function toggleMoment(key: string) {
    setMoments(current => current.includes(key) ? current.filter(k => k !== key) : [...current, key])
  }

  const chosen = MOMENTS.filter(m => moments.includes(m.key))
  const titles = [
    '이 삶이, 영원히 반복된다면',
    '먼저, 내 첫 반응은요?',
    '다시 겪고 싶지 않은 것이 있나요?',
    '편집은, 허락되지 않습니다',
    '처음과 지금을 나란히',
  ]

  return (
    <section className="ph-no-capture ph-mask mx-auto max-w-3xl px-6 py-12 text-[#29372f]" data-private>
      <Link href="/" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">← 오늘의철학</Link>
      <p className="mb-3 mt-8 text-xs tracking-widest">호기심으로 시작하는 질문 · {step === 0 ? '한 가지 상상에서 시작하기' : `${step} / 4`}</p>
      <h1 ref={heading} tabIndex={-1} className="mb-6 font-serif text-3xl leading-relaxed focus:outline-none sm:text-4xl">{titles[step]}</h1>

      {step === 0 && <>
        <figure className="mb-6">
          <Image src="/explorer/friedrich-wanderer-pd.webp" alt="안개가 깔린 산봉우리들을 내려다보는 한 사람의 뒷모습을 그린 회화" width={1280} height={1639} sizes="(max-width: 768px) calc(100vw - 48px), 672px" preload className="h-auto w-full" />
          <figcaption className="mt-2 text-right text-[10px] text-muted">카스파르 다비드 프리드리히, 〈안개 바다 위의 방랑자〉(1818경) · 공개 저작물</figcaption>
        </figure>
        <p className="text-base leading-8">깊은 밤, 당신이 혼자 있을 때 악마가 찾아와 이렇게 말한다고 상상해보세요. <strong className="font-normal">“지금 살고 있는 이 삶을 — 모든 기쁨과 고통, 모든 순서와 순간을 하나도 바뀌지 않고 — 영원히 다시 살게 될 것이다.”</strong></p>
        <p className="mt-4 text-base leading-8">니체가 『즐거운 학문』에서 던진, 스스로 “가장 무거운 무게”라 불린 상상입니다. 그는 물었어요. 당신은 주저앉을 것인가, 아니면 <strong className="font-normal">“그렇다면 한 번 더”</strong>라고 답할 것인가.</p>
        <p className="mt-4 text-sm leading-7 text-muted">고백이 아니라 상상이에요. 미래에 대한 예언도 아니고, 정답을 맞히는 자리도 아닙니다.</p>
        <button className={`${button} mt-8 bg-[#35463d] text-white`} onClick={() => { milestone('recurrence_practice_started'); go(1) }}>악마의 제안 듣기</button>
      </>}

      {step === 1 && <>
        <p className="mb-5 text-sm leading-8">악마의 말이 끝난 순간 — 머릿속에 제일 먼저 뜬 반응에 가까운 것을 골라보세요.</p>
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
        <button className={`${button} mt-6`} disabled={firstThought === null && !firstNote.trim()} onClick={() => go(2)}>비우고 싶은 것 살펴보기</button>
      </>}

      {step === 2 && <>
        <p className="mb-5 text-sm leading-8">지금까지의 삶에서, 반복된다면 빼버리고 싶은 것이 있나요? 해당하는 것을 모두 골라보세요. 없다면 고르지 않고 넘어가도 괜찮아요.</p>
        <div className="flex flex-wrap gap-2">
          {MOMENTS.map(moment => (
            <button key={moment.key} type="button" aria-pressed={moments.includes(moment.key)} onClick={() => toggleMoment(moment.key)}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${moments.includes(moment.key) ? 'border-[#35463d] bg-[#35463d] text-white' : 'border-[#35463d]/40 hover:bg-[#35463d]/5'}`}>
              {moment.label}
            </button>
          ))}
        </div>
        <button className={`${button} mt-8`} onClick={() => { milestone('recurrence_practice_moments_explored'); go(3) }}>악마의 조건 듣기</button>
      </>}

      {step === 3 && <>
        <p className="mb-6 text-sm leading-8">악마는 거래하지 않습니다. 순간을 골라 빼는 것은 허락되지 않아요 — 그것들을 뺀 삶은, 더 이상 당신의 삶이 아니니까요.</p>
        {chosen.length > 0 ? (
          <>
            {chosen.map(moment => (
              <div key={moment.key} className="mb-4 border-l-2 border-[#35463d]/50 pl-5">
                <p className="text-xs tracking-widest text-muted">{moment.label}</p>
                <p className="mt-2 text-sm leading-7">{moment.note}</p>
              </div>
            ))}
            <p className="mt-6 text-sm leading-8">그래서 니체의 질문은 고통을 찬양하라는 말이 아니에요. 편집 없이, 통째로 — 이 삶을 한 번 더라고 말할 수 있는가를 묻는 겁니다.</p>
          </>
        ) : (
          <p className="text-sm leading-8">빼고 싶은 것이 딱히 없다면 — 니체의 질문에는 이미 절반쯤 답해져 있는 셈이에요. 남은 절반은 이것이에요. 지금 살고 있는 하루가, 반복해도 좋은 하루인가.</p>
        )}
        <button className={`${button} mt-8`} onClick={() => { milestone('recurrence_practice_compared'); go(4) }}>처음 반응과 비교하기</button>
      </>}

      {step === 4 && <>
        <div className="mb-8 grid gap-5 border-y border-[#35463d]/20 py-6 sm:grid-cols-2">
          <div>
            <p className="text-xs tracking-widest">처음의 반응</p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">{firstThought !== null ? FIRST_THOUGHTS[firstThought] : firstNote || '적지 않고 생각했어요.'}</p>
          </div>
          <div>
            <p className="text-xs tracking-widest">조건을 들은 뒤</p>
            <p className="mt-2 text-sm leading-7">{chosen.length > 0 ? `비우고 싶었던 것들이 사실은 연결되어 있었어요: ${chosen.map(m => m.label).join(', ')}` : '통째로 긍정하는 것이 무슨 뜻인지 조금 보였어요.'}</p>
          </div>
        </div>
        <p className="mb-6 border-l-2 border-[#9b9377] pl-5 text-sm leading-8">이 상상은 예언이 아니라 거울이에요. 영원히 반복된다면 다시 살아도 좋을 하루를 — 오늘 살고 있나요? 내일의 하루를 고를 때, 이 질문을 잣대로 쓸 수 있다면 악마의 제안은 이미 일을 한 셈입니다.</p>
        <label htmlFor={`${id}-after`} className="text-sm">지금의 생각 · 선택 입력</label>
        <textarea id={`${id}-after`} className={field} maxLength={300} value={after} onChange={e => setAfter(e.target.value)} placeholder="생각이 그대로여도 괜찮아요." />
        <DiscoveryCard episode="recurrence" />
      </>}

      {step > 0 && <button className={`${button} mr-3 mt-6`} onClick={() => go(step - 1)}>이전으로</button>}

      <div className="mt-8 border-t border-[#35463d]/20 pt-6">
        <p className="mb-3 text-xs leading-6">철학적 바탕: 니체 『즐거운 학문』 341절, “가장 무거운 무게”의 영원회귀 사상. 장면과 선택지는 입문용 재구성이며 정답 판정이 아닙니다.</p>
        <p className="text-xs leading-6">선택과 입력은 이 화면에만 남고 새로고침하면 사라져요. 서버나 AI로 보내지 않고, 선택 내용은 분석 이벤트에 포함하지 않습니다.</p>
        <nav aria-label="이어서 볼 철학" className="mt-5 flex flex-wrap gap-5 text-sm underline underline-offset-4">
          <Link href="/practice/theseus">모든 판자가 바뀐 배는</Link>
          <Link href="/practice/promise">아무도 보지 않는다면</Link>
          <Link href="/thoughts">남긴 한 줄 보기</Link>
        </nav>
      </div>
    </section>
  )
}
