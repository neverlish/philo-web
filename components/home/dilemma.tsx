'use client'

import Image from 'next/image'
import { ArrowLeft, ArrowRight, Maximize2, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { DILEMMAS, type Choice } from '@/lib/dilemmas'
import { decodeInvite } from '@/lib/dilemma-invite'
import type { Artwork } from '@/lib/dilemma-art'
import { trackPractice } from '@/lib/posthog/practice-events'
import { DilemmaResult } from './dilemma-result'
import styles from './dilemma.module.css'

const total = DILEMMAS.length
const number = (n: number) => String(n).padStart(2, '0')

function SceneArt({ artwork, followup, preload }: { artwork: Artwork; followup: boolean; preload: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState(false)
  return <figure className="mt-4">
    <button className={`relative block w-full overflow-hidden bg-[#e7e1d4] ${followup ? 'aspect-[2.9]' : 'aspect-[2.15]'}`}
      aria-label={`${artwork.label} 크게 보기`} aria-haspopup="dialog" onClick={() => {
        trackPractice('dilemma_art_clicked')
        setOpened(true)
        dialog.current?.showModal()
      }}>
      <Image src={artwork.src} alt={artwork.alt} fill sizes="(max-width: 448px) calc(100vw - 48px), 400px" preload={preload} className="object-cover" style={{ objectPosition: `50% ${artwork.focus}%` }} />
      <span className="absolute bottom-2 right-2 bg-black/50 p-1.5 text-white"><Maximize2 size={14} /></span>
    </button>
    <figcaption className="mt-1.5 text-right text-[10px] text-muted">{artwork.label}</figcaption>
    <dialog ref={dialog} aria-label={artwork.label} className="fixed inset-0 m-auto w-[94vw] max-w-3xl bg-transparent text-white backdrop:bg-[#141914]/95"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}
      onClose={() => trackPractice('dilemma_art_closed')}>
      <div className="mb-2 flex items-center justify-between gap-4 pl-2">
        <span className="font-serif text-sm">{artwork.label}</span>
        <button aria-label="그림 닫기" className="p-3" onClick={() => dialog.current?.close()}><X size={20} /></button>
      </div>
      {opened && <Image src={artwork.src} width={1280} height={960} unoptimized alt={artwork.alt} className="h-auto max-h-[75dvh] w-full object-contain" />}
    </dialog>
  </figure>
}

function subscribeToInvitation(notify: () => void) {
  window.addEventListener('hashchange', notify)
  window.addEventListener('popstate', notify)
  return () => {
    window.removeEventListener('hashchange', notify)
    window.removeEventListener('popstate', notify)
  }
}

function readInvite(): string | null {
  return window.history.state?.dilemmaInvite ?? null
}

export function Dilemma() {
  const code = useSyncExternalStore(subscribeToInvitation, readInvite, () => null)
  return <DilemmaRun key={code} code={code} />
}

function DilemmaRun({ code }: { code: string | null }) {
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
  const friend = code ? decodeInvite(code) : null

  useEffect(() => {
    // The server renders the solo entry before hydration reads the invitation.
    if (code !== readInvite()) return
    if (lastStep.current === step) return
    if (lastStep.current === null && code && code !== 'invalid') trackPractice('dilemma_invite_viewed')
    if (lastStep.current !== null) {
      heading.current?.focus({ preventScroll: true })
      heading.current?.closest('section')?.scrollIntoView?.({ block: 'start' })
    }
    lastStep.current = step
    if (finished) {
      trackPractice('dilemma_completed')
      trackPractice(code && code !== 'invalid' ? 'dilemma_comparison_viewed' : 'dilemma_portrait_viewed')
    } else if (phase === 0) trackPractice('dilemma_viewed', { round: index + 1 })
    else if (phase === 1) trackPractice('dilemma_followup_viewed', { round: index + 1 })
    else trackPractice('dilemma_round_completed', { round: index + 1 })
  }, [code, finished, index, phase, step])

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
        {step === 0 && friend && <p className="mt-4 border-l-2 border-[#985334] pl-3 text-sm leading-6">친구가 보낸 딜레마예요. 일곱 장면을 마치면 둘의 선택을 나란히 볼 수 있어요.</p>}
        {step === 0 && code && !friend && <p role="status" className="mt-4 text-sm text-muted">초대 링크를 읽을 수 없어요. 새 링크를 받거나 혼자 시작해 보세요.</p>}
        {phase > 0 && <p className="mt-5 text-sm text-muted">처음엔 “{scene.options[first]}”</p>}
        <h1 ref={heading} tabIndex={-1} id="dilemma-title" className={`mt-4 whitespace-pre-line break-keep font-serif leading-[1.5] tracking-tight outline-none ${phase === 1 ? 'text-[23px]' : 'text-[clamp(21px,6.5vw,27px)]'}`}>
          {finished ? (friend ? '우리 생각은 어디서 갈렸을까?' : '내 마음이 움직인 순간') : phase === 0 ? scene.question : phase === 1 ? scene.followups[first] :
            first === second ? '조건이 달라도 같은 선택이네요.' : '이번에는 마음이 바뀌었네요.'}
        </h1>
        {finished ? <>
          <DilemmaResult answers={answers} friend={friend} />
          <button className={styles.next} onClick={() => { trackPractice('dilemma_restart_clicked'); setAnswers([]); setStep(0) }}>
            다시 선택해 보기 <RotateCcw size={16} />
          </button>
        </> : phase === 2 ? <>
          <div className="mt-4 grid grid-cols-2 gap-1" aria-hidden="true">
            {[scene.art, scene.followupArt].map(artwork => (
              <div key={artwork.src} className="relative aspect-[2] overflow-hidden bg-[#e7e1d4]">
                <Image src={artwork.src} alt="" fill sizes="(max-width: 448px) calc(100vw - 48px), 400px"
                  className="object-cover" style={{ objectPosition: `50% ${artwork.focus}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-5 border-l-2 border-[#985334] pl-4">
            <p className="break-keep text-sm leading-6 text-muted">{scene.followups[first]}</p>
            <p className="mt-2 font-serif text-lg">{scene.options[second]}</p>
          </div>
          <p className="mt-6 break-keep text-base leading-8">{scene.reflection}</p>
          <button className={styles.next} onClick={() => { trackPractice('dilemma_next_clicked', { round: index + 1 }); setStep(step + 1) }}>
            {index === total - 1 ? (friend ? '친구와 내 답 비교하기' : '내 선택 모아보기') : '다음 딜레마'} <ArrowRight size={18} />
          </button>
        </> : <>
          <SceneArt artwork={phase === 0 ? scene.art : scene.followupArt} followup={phase === 1} preload={step === 0} />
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
        {step === 0 ? <p className="mt-4 text-center text-xs leading-5 text-muted">로그인 없이 7문항 · {friend ? '내 답은 자동으로 전송되지 않아요.' : '끝에서 나의 가치관 초상화를 만나요.'}</p> :
          !finished && <button className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-muted" onClick={() => {
            trackPractice('dilemma_back_clicked', { round: index + 1 })
            setStep(step - 1)
          }}><ArrowLeft size={14} /> 이전으로</button>}
      </div>
    </section>
  )
}
