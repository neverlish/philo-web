'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DILEMMAS, type Choice } from '@/lib/dilemmas'
import { trackPractice } from '@/lib/posthog/practice-events'
import styles from './dilemma.module.css'

const total = DILEMMAS.length
const number = (n: number) => String(n).padStart(2, '0')

export function Dilemma() {
  // Each scene has three beats: a choice, a changed circumstance, a reflection.
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Choice[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const lastStep = useRef<number | null>(null)
  const index = Math.floor(step / 3)
  const phase = step % 3
  const finished = index === total
  const scene = DILEMMAS[index]
  const first = answers[index * 2]
  const second = answers[index * 2 + 1]
  const changed = finished ? DILEMMAS.filter((_, i) => answers[2 * i] !== answers[2 * i + 1]) : []

  useEffect(() => {
    if (lastStep.current === step) return
    if (lastStep.current !== null) {
      heading.current?.focus({ preventScroll: true })
      heading.current?.closest('section')?.scrollIntoView?.({ block: 'start' })
    }
    lastStep.current = step
    if (finished) trackPractice('dilemma_completed')
    else if (phase === 0) trackPractice('dilemma_viewed', { round: index + 1 })
    else if (phase === 1) trackPractice('dilemma_followup_viewed', { round: index + 1 })
    else trackPractice('dilemma_round_completed', { round: index + 1 })
  }, [finished, index, phase, step])

  function choose(choice: Choice) {
    trackPractice(phase === 0 ? 'dilemma_choice_clicked' : 'dilemma_followup_clicked', { round: index + 1 })
    setAnswers([...answers.slice(0, index * 2 + phase), choice])
    setStep(step + 1)
  }

  return (
    <section aria-labelledby="dilemma-title" data-private className={`ph-no-capture ph-mask scroll-mt-16 ${styles.book}`}>
      <div className="flex items-center justify-between text-xs tracking-widest">
        <span>오늘의 딜레마 · {finished ? '돌아보기' : scene.theme}</span>
        <span className="font-serif tabular-nums"><b>{number(Math.min(index + 1, total))}</b> / {number(total)}</span>
      </div>
      <div aria-hidden="true" className="mt-3 flex gap-1">
        {DILEMMAS.map((item, i) => <span key={item.theme} className={`h-0.5 flex-1 ${i <= index ? 'bg-[#985334]' : 'bg-[#ded8ca]'}`} />)}
      </div>
      <div key={step} className={styles.page}>
        {phase > 0 && <p className="mt-5 text-sm text-muted">처음엔 “{scene.options[first]}”</p>}
        <h1 ref={heading} tabIndex={-1} id="dilemma-title" className={`mt-4 whitespace-pre-line break-keep font-serif leading-[1.5] tracking-tight outline-none ${phase === 1 ? 'text-[23px]' : 'text-[clamp(21px,6.5vw,27px)]'}`}>
          {finished ? '내 마음이 움직인 순간' : phase === 0 ? scene.question : phase === 1 ? scene.followups[first] :
            first === second ? '조건이 달라도 같은 선택이네요.' : '이번에는 마음이 바뀌었네요.'}
        </h1>
        {finished ? <>
          <p className="mt-4 break-keep text-sm leading-7">
            {changed.length === 0 ? '일곱 장면 모두 처음과 같은 답을 골랐어요. 같은 답을 골랐더라도 이유까지 같았을까요?' :
              `일곱 장면 중 ${changed.length}곳에서 선택이 달라졌어요. ‘${changed[0].theme}’에서 처음 마음이 바뀌었네요. 무엇이 가장 중요해졌나요?`}
          </p>
          <ol className="mt-5 divide-y divide-[#35463d]/20 border-y border-[#35463d]/20">
            {DILEMMAS.map((item, i) => {
              const a = answers[i * 2], b = answers[i * 2 + 1]
              return (
                <li key={item.theme} className="py-4">
                  <p className="text-xs tracking-widest text-muted">{number(i + 1)} · {item.theme}</p>
                  <p className="mt-2 break-keep font-serif leading-7">{item.question.replace('\n', ' ')}</p>
                  <p className="mt-2 break-keep text-sm leading-6 text-muted">{item.followups[a]}</p>
                  <p className="mt-2 text-sm">{a === b ? `두 번 모두 · ${item.options[a]}` : <>{item.options[a]} → <strong className="text-[#914525]">{item.options[b]}</strong></>}</p>
                </li>
              )
            })}
          </ol>
          <button className={styles.next} onClick={() => { trackPractice('dilemma_restart_clicked'); setAnswers([]); setStep(0) }}>
            다시 선택해 보기 <RotateCcw size={16} />
          </button>
        </> : phase === 2 ? <>
          <div className="mt-5 border-l-2 border-[#985334] pl-4">
            <p className="break-keep text-sm leading-6 text-muted">{scene.followups[first]}</p>
            <p className="mt-2 font-serif text-lg">{scene.options[second]}</p>
          </div>
          <p className="mt-6 break-keep text-base leading-8">{scene.reflection}</p>
          <button className={styles.next} onClick={() => { trackPractice('dilemma_next_clicked', { round: index + 1 }); setStep(step + 1) }}>
            {index === total - 1 ? '내 선택 모아보기' : '다음 딜레마'} <ArrowRight size={18} />
          </button>
        </> : <>
          {phase === 0 && <figure className="mt-5">
            <div className="relative aspect-[2.15] overflow-hidden bg-[#e7e1d4]">
              <Image src={`/explorer/${scene.art}.webp`} alt="" fill sizes="(max-width: 448px) calc(100vw - 48px), 400px" preload={index === 0} className="object-cover" />
            </div>
            <figcaption className="mt-1.5 text-right text-[10px] text-muted">{scene.credit ?? '질문을 그린 AI 상상화'}</figcaption>
          </figure>}
          <div className="mt-4 space-y-2.5">
            {([0, 1] as const).map(choice => (
              <button key={choice} className={styles.option} onClick={() => choose(choice)}>
                <span aria-hidden="true" className="font-serif text-xl italic">{choice ? 'B' : 'A'}</span>
                {scene.options[choice]}
                <ArrowRight size={17} strokeWidth={1.5} className="ml-auto shrink-0" />
              </button>
            ))}
          </div>
        </>}
        {step === 0 ? <p className="mt-4 text-center text-xs text-muted">정답도, 로그인도 없어요. 마음이 가는 쪽을 골라보세요.</p> :
          !finished && <button className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-muted" onClick={() => {
            trackPractice('dilemma_back_clicked', { round: index + 1 })
            setStep(step - 1)
          }}><ArrowLeft size={14} /> 이전으로</button>}
      </div>
      <Link href="/practice/theseus" prefetch={false} onClick={() => trackPractice('dilemma_compare_clicked')}
        className="mt-6 flex min-h-12 items-center justify-between border-t border-[#35463d]/20 pt-2 text-sm">
        테세우스의 배로 친구와 생각 비교하기 <ArrowRight size={16} />
      </Link>
    </section>
  )
}
