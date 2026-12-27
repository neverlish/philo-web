'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { DiscoveryCard } from '@/components/discovery/discovery-card'
import { trackPractice } from '@/lib/posthog/practice-events'
import { decodeTheseusAnswers, buildCompareUrl, type TheseusAnswers } from '@/lib/practice-compare'

const button = 'min-h-11 border border-[#35463d] px-5 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-40'
const field = 'mt-3 block min-h-28 w-full border border-[#35463d]/35 bg-[#faf9f5] p-4 text-base leading-7 focus-visible:outline-2 focus-visible:outline-[#35463d]'

const FIRST_THOUGHTS = [
  '조금씩 바뀌었어도 여전히 같은 배라고 봐요',
  '다 바뀌었다면 이미 다른 배라고 봐요',
  '무엇을 기준으로 하느냐에 따라 달라요',
  '아직 잘 모르겠어요',
] as const

type Ship = 'rebuilt' | 'repaired' | 'both'

const CRITERIA: readonly { key: string; label: string; ship: Ship; note: string }[] = [
  { key: 'material', label: '그것을 이루는 재료와 부분들', ship: 'rebuilt', note: '재료가 기준이라면 — 원래 판자들로 조립된 배가 진짜예요. 수리된 배의 재료는 모두 바뀌었으니까요.' },
  { key: 'form', label: '형태와 만든 방식', ship: 'both', note: '형태가 기준이라면 — 두 배 모두 테세우스의 배처럼 생겼어요. 답이 둘이 되어버려요.' },
  { key: 'continuity', label: '끊기지 않고 이어져 온 역사', ship: 'repaired', note: '연속성이 기준이라면 — 조금씩 수리하며 항해해온 배가 진짜예요. 재조립된 배는 중간에 끊겼으니까요.' },
  { key: 'name', label: '사람들이 그렇게 여기고 불러온 것', ship: 'repaired', note: '사람들의 기억이 기준이라면 — 아테네인들이 늘 테세우스의 배라고 여겨온, 수리된 배가 진짜예요.' },
]

const SHIP_LABEL: Record<Ship, string> = { rebuilt: '재조립된 배', repaired: '수리되어 온 배', both: '두 배 모두' }

function compareSummary(myThought: number | null, myCriteria: string[], friendThought: number | null, friendCriteria: string[]): string {
  const shared = myCriteria.filter(key => friendCriteria.includes(key))
  const sameThought = myThought !== null && myThought === friendThought
  const sameCriteria = myCriteria.length === friendCriteria.length && shared.length === myCriteria.length
  if (sameCriteria) {
    if (sameThought) return '첫 생각도, 잣대도 같네요. 그 기준을 고른 이유까지 같았을까요?'
    if (myThought === null || friendThought === null) return '같은 기준을 골랐네요. 처음에 어느 배를 떠올렸는지 서로 물어보세요.'
    return '처음 생각은 달랐는데 같은 기준을 골랐네요. 어느 순간부터 같은 쪽을 보게 됐을까요?'
  }
  if (shared.length > 0) {
    return '겹치는 기준도, 다른 기준도 있네요. 어디서 갈라졌는지가 둘의 대화거리입니다 — 왜 그 기준이 중요한지 서로에게 물어보세요.'
  }
  return '잣대가 하나도 겹치지 않네요. 친구는 무엇을 보고 골랐을까요?'
}

function subscribeToInvitation(notify: () => void) {
  window.addEventListener('hashchange', notify)
  window.addEventListener('popstate', notify)
  return () => {
    window.removeEventListener('hashchange', notify)
    window.removeEventListener('popstate', notify)
  }
}

function readInvitation(): string | null {
  return window.history.state?.theseusInvite ?? null
}

export function TheseusReflection() {
  const code = useSyncExternalStore(subscribeToInvitation, readInvitation, () => null)
  return <ShipExperiment key={code} compare={code ? decodeTheseusAnswers(code) : null} />
}

function CompareLink({ firstThought, criteria }: TheseusAnswers) {
  const [copied, setCopied] = useState<'idle' | 'pending' | 'success' | 'failed'>('idle')
  const [compareUrl, setCompareUrl] = useState('')

  async function copyCompareLink() {
    trackPractice('theseus_compare_link_clicked')
    const url = buildCompareUrl(window.location.origin, '/practice/theseus', { firstThought, criteria })
    setCopied('pending')
    try {
      await navigator.clipboard.writeText(url)
      setCopied('success')
      trackPractice('theseus_compare_link_copied')
    } catch {
      setCompareUrl(url)
      setCopied('failed')
      trackPractice('theseus_compare_copy_failed')
    }
  }

  return (
    <section aria-labelledby="share-compare-heading" className="mb-8 border-y border-[#35463d]/20 py-6">
      <h2 id="share-compare-heading" className="font-serif text-xl">친구와 비교하기</h2>
      <p className="mt-3 text-sm leading-7 text-muted">링크를 받은 사람은 체험을 마치면 내 첫 선택과 기준을 볼 수 있어요. 직접 쓴 글은 들어가지 않아요.</p>
      <button type="button" className={`${button} mt-5 bg-[#35463d] text-white`} disabled={copied === 'pending'} onClick={copyCompareLink}>
        비교 링크 복사하기
      </button>
      <div role="status" className="text-sm">
        {copied === 'success' && <p className="mt-3">복사했어요. 친구에게 보내보세요.</p>}
        {copied === 'failed' && <label className="mt-3 block">복사가 되지 않았어요. 아래 링크를 직접 복사해 주세요.
          <input readOnly value={compareUrl} onFocus={e => e.target.select()} className="mt-2 w-full border border-[#35463d]/25 bg-[#faf9f5] p-3" />
        </label>}
      </div>
    </section>
  )
}

// A curiosity-type exploration that needs no confession: the Ship of Theseus
// from Plutarch, with Hobbes' reassembly twist, rebuilt as a short interactive
// thought experiment about what makes a thing the same thing over time.
function ShipExperiment({ compare }: { compare: TheseusAnswers | null }) {
  const id = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const comparisonChoices = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [firstThought, setFirstThought] = useState<number | null>(null)
  const [firstNote, setFirstNote] = useState('')
  const [criteria, setCriteria] = useState<string[]>([])
  const [after, setAfter] = useState('')
  const milestones = useRef(new Set<string>())

  function go(next: number) {
    setStep(next)
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView?.({ block: 'start' })
    })
  }
  function milestone(event: 'theseus_practice_started' | 'theseus_practice_criteria_explored' | 'theseus_practice_compared' | 'theseus_compare_landed' | 'theseus_compare_revealed') {
    if (!milestones.current.has(event)) {
      milestones.current.add(event)
      trackPractice(event)
    }
  }
  function toggleCriterion(key: string) {
    setCriteria(current => current.includes(key) ? current.filter(k => k !== key) : [...current, key])
  }
  useEffect(() => {
    if (compare) milestone('theseus_compare_landed')
  }, [compare])

  useEffect(() => {
    const target = comparisonChoices.current
    if (!target || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        milestone('theseus_compare_revealed')
        observer.disconnect()
      }
    }, { threshold: 0.5 })
    observer.observe(target)
    return () => observer.disconnect()
  }, [step])

  const chosen = CRITERIA.filter(c => criteria.includes(c.key))
  const ships = Array.from(new Set(chosen.map(c => c.ship)))
  const chosenLabels = chosen.map(c => c.label).join('\u2019, \u2018')
  const titles = [
    '모든 판자가 바뀐 배는',
    '먼저, 내 첫 생각은요?',
    '무엇이 어떤 것을 ‘같은 것’으로 만드나요?',
    '낡은 판자로 다시 조립한다면',
    compare ? '두 사람의 선택' : '처음과 지금을 나란히',
  ]

  return (
    <section className="ph-no-capture ph-mask mx-auto max-w-3xl px-6 py-12 text-[#29372f]" data-private>
      <Link href="/" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">← 오늘의철학</Link>
      <p className="mb-3 mt-8 text-xs tracking-widest">호기심으로 시작하는 질문 · {step === 0 ? '한 가지 상상에서 시작하기' : `${step} / 4`}</p>
      <h1 ref={heading} tabIndex={-1} className="mb-6 scroll-mt-14 font-serif text-3xl leading-relaxed focus:outline-none sm:text-4xl">{titles[step]}</h1>

      {step === 0 && <>
        {compare && (
          <p className="mb-5 border-l-2 border-[#9A5B38] pl-4 text-sm leading-7">친구가 먼저 겪어보고 보낸 질문이에요. 내 선택을 마치면 친구와 나란히 비교할 수 있어요.</p>
        )}
        <figure className="mb-6">
          <Image src="/explorer/theseus-ship-pd.webp" alt="돛을 올린 고대 그리스 배가 바다를 항해하는 모습을 그린 회화" width={1296} height={641} sizes="(max-width: 768px) calc(100vw - 48px), 672px" preload className="h-auto w-full" />
          <figcaption className="mt-2 text-right text-[10px] text-muted">존 윌리엄 워터하우스, 〈율리시스와 세이렌〉(1891) · 공개 저작물</figcaption>
        </figure>
        <p className="text-base leading-8">아테네 사람들은 영웅 테세우스가 크레테에서 돌아올 때 탄 배를 기념으로 보존했습니다. 판자가 썩으면 새 판자로 갈아 끼우며요. 그러기를 오랜 세월 — 배의 판자가 하나같이 바뀌었습니다.</p>
        <p className="mt-4 text-base leading-8">그때 누군가 물었어요. <strong className="font-normal">이 배는 아직도 테세우스의 배인가?</strong> 플루타르코스가 전하는 이야기이고, 철학자들이 이천 년 넘게 붙들고 있는 질문입니다.</p>
        <p className="mt-4 text-sm leading-7 text-muted">고백이 아니라 상상이에요. 정답을 맞히는 자리도 아니고, 생각만 하고 끝나도 괜찮습니다.</p>
        <button className={`${button} mt-8 bg-[#35463d] text-white`} onClick={() => { milestone('theseus_practice_started'); go(1) }}>배에 오르기</button>
      </>}

      {step === 1 && <>
        <p className="mb-5 text-sm leading-8">판자가 모두 바뀐 배 — 머릿속에 제일 먼저 뜬 생각에 가까운 것을 골라보세요.</p>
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
        <button className={`${button} mt-6`} disabled={firstThought === null && !firstNote.trim()} onClick={() => go(2)}>기준 살펴보기</button>
      </>}

      {step === 2 && <>
        <p className="mb-5 text-sm leading-8">어떤 것이 시간이 지나도 ‘같은 것’이라고 불리려면 무엇이 같아야 할까요? 평소의 생각에 가까운 것을 모두 골라보세요.</p>
        <div className="flex flex-wrap gap-2">
          {CRITERIA.map(criterion => (
            <button key={criterion.key} type="button" aria-pressed={criteria.includes(criterion.key)} onClick={() => toggleCriterion(criterion.key)}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${criteria.includes(criterion.key) ? 'border-[#35463d] bg-[#35463d] text-white' : 'border-[#35463d]/40 hover:bg-[#35463d]/5'}`}>
              {criterion.label}
            </button>
          ))}
        </div>
        <button className={`${button} mt-8`} disabled={criteria.length === 0} onClick={() => { milestone('theseus_practice_criteria_explored'); go(3) }}>낡은 판자의 행방 듣기</button>
      </>}

      {step === 3 && <>
        <p className="mb-4 text-sm leading-8">여기서 이야기가 하나 더해져요. 누군가 바꿔 낸 <strong className="font-normal">낡은 판자들을 하나도 빠뜨리지 않고 모아, 그대로 배를 다시 조립</strong>했다고 합니다.</p>
        <p className="mb-6 text-sm leading-8">이제 두 척이 있어요. 원래 재료로 조립된 배, 그리고 판자를 갈며 끊이지 않고 항해해온 배. 고르신 기준들은 어느 쪽을 가리킬까요?</p>
        {chosen.map(criterion => (
          <div key={criterion.key} className={`mb-4 border-l-2 pl-5 ${criterion.ship === 'rebuilt' ? 'border-[#9b9377]' : criterion.ship === 'repaired' ? 'border-[#35463d]' : 'border-[#35463d]/40'}`}>
            <p className="text-xs tracking-widest text-muted">{criterion.label} → {SHIP_LABEL[criterion.ship]}</p>
            <p className="mt-2 text-sm leading-7">{criterion.note}</p>
          </div>
        ))}
        {ships.length > 1 && (
          <p className="mt-2 text-sm leading-8">고르신 기준들이 서로 다른 배를 가리키네요. ‘같은 것’이라는 말 하나에 서로 다른 잣대가 섞여 있었다는 것 — 이 질문이 이천 년을 간 이유입니다.</p>
        )}
        {ships.length === 1 && chosen.length > 0 && (
          <p className="mt-2 text-sm leading-8">고르신 기준들은 한쪽을 가리키네요. 그런데 다른 기준을 든 사람에게는 답이 달라집니다. 다를 수밖에 없는 잣대가 이 안에 들어 있어요.</p>
        )}
        <button className={`${button} mt-8`} onClick={() => { milestone('theseus_practice_compared'); go(4) }}>{compare ? '친구와 내 선택 비교하기' : '처음 생각과 비교하기'}</button>
      </>}

      {step === 4 && <>
        {compare ? (
          <section aria-labelledby="compare-heading" className="mb-6">
            <h2 id="compare-heading" className="font-serif text-xl">친구와 나란히 놓아보면</h2>
            <div id="compare-choices" ref={comparisonChoices} className="mt-5 grid grid-cols-2 gap-5">
              <div>
                <p className="text-xs tracking-widest text-muted">나의 첫 생각</p>
                <p className="mt-2 text-sm leading-7">{firstThought !== null ? FIRST_THOUGHTS[firstThought] : '직접 적었어요'}</p>
              </div>
              <div>
                <p className="text-xs tracking-widest text-muted">친구의 첫 생각</p>
                <p className="mt-2 text-sm leading-7">{compare.firstThought !== null ? FIRST_THOUGHTS[compare.firstThought] : '첫 생각은 비공개예요'}</p>
              </div>
            </div>
            <div className="mt-6 space-y-2.5">
                <p className="text-xs tracking-widest text-muted">‘같은 것’을 만드는 기준</p>
                {CRITERIA.filter(c => criteria.includes(c.key) || compare.criteria.includes(c.key)).map(c => {
                  const mine = criteria.includes(c.key)
                  const theirs = compare.criteria.includes(c.key)
                  return (
                    <div key={c.key} className="flex items-center justify-between gap-3">
                      <span className="text-sm leading-6">{c.label}</span>
                      <span className="flex shrink-0 gap-1.5 text-xs">
                        {mine && <span className="rounded-full bg-[#35463d] px-2.5 py-1 text-white">나</span>}
                        {theirs && <span className="rounded-full bg-[#9A5B38] px-2.5 py-1 text-white">친구</span>}
                      </span>
                    </div>
                  )
                })}
            </div>
            <p className="mt-6 border-l-2 border-[#9b9377] pl-4 text-sm leading-7">{compareSummary(firstThought, criteria, compare.firstThought, compare.criteria)}</p>
          </section>
        ) : (
          <div className="mb-6 grid gap-5 border-t border-[#35463d]/20 pt-6 sm:grid-cols-2">
            <div>
              <p className="text-xs tracking-widest">처음의 생각</p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">{firstThought !== null ? FIRST_THOUGHTS[firstThought] : firstNote}</p>
            </div>
            <div>
              <p className="text-xs tracking-widest">기준을 나눠본 뒤</p>
              <p className="mt-2 text-sm leading-7">{`내게 중요한 기준은 ‘${chosenLabels}’ 쪽이었어요.`}</p>
            </div>
          </div>
        )}
        <CompareLink firstThought={firstThought} criteria={criteria} />
        {compare && firstNote.trim() && <p className="mb-5 whitespace-pre-wrap break-words text-sm leading-7">내가 처음 쓴 글 · 나만 보기<br />{firstNote}</p>}
        <p className="mb-6 text-sm leading-8 border-l-2 border-[#9b9377] pl-5">그리고 이 질문은 배에서 멈추지 않아요. 생각도 기억도 조금씩 달라져 왔다면 — 지금의 나는 몇 년 전의 나와 같은 사람일까요? 나를 나로 만드는 기준은 어디에 있을까요?</p>
        <label htmlFor={`${id}-after`} className="text-sm">지금의 생각 · 선택 입력</label>
        <textarea id={`${id}-after`} className={field} maxLength={300} value={after} onChange={e => setAfter(e.target.value)} placeholder="생각이 그대로여도 괜찮아요. 어떤 기준이 내게 중요한지 조금 보이나요?" />
        <DiscoveryCard episode="theseus" />
      </>}

      {step > 0 && <button className={`${button} mr-3 mt-6`} onClick={() => go(step - 1)}>이전으로</button>}

      <div className="mt-8 border-t border-[#35463d]/20 pt-6">
        <p className="mb-3 text-xs leading-6">철학적 바탕: 플루타르코스 『영웅전』 테세우스 편에 전하는 배의 이야기와, 토마스 홉스가 덧붙인 재조립 질문. 장면과 선택지는 입문용 재구성이며 정답 판정이 아닙니다.</p>
        <p className="text-xs leading-6">비교 링크에는 첫 선택과 기준만 담겨요. 링크를 아는 사람은 선택을 볼 수 있어요. 직접 쓴 글은 공유되지 않고, 선택과 글은 분석 이벤트에 넣지 않아요.</p>
        <nav aria-label="이어서 볼 철학" className="mt-5 flex flex-wrap gap-5 text-sm underline underline-offset-4">
          <Link href="/practice/promise">아무도 보지 않는다면</Link>
          <Link href="/explore/descartes">확실함을 멈추는 연습</Link>
          <Link href="/thoughts">남긴 한 줄 보기</Link>
        </nav>
      </div>
    </section>
  )
}
