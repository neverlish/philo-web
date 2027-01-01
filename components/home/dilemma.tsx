'use client'

import Image from 'next/image'
import Link from 'next/link'
import { SocialLink } from '@/components/share/social-link'
import { ArrowLeft, ArrowRight, ChevronDown, ImageDown, Maximize2, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { DILEMMAS, QUESTIONS, SPOTLIGHT, type Choice } from '@/lib/dilemmas'
import { decodeInvite } from '@/lib/dilemma-invite'
import { art, type Artwork } from '@/lib/dilemma-art'
import { trackPractice } from '@/lib/posthog/practice-events'
import { DilemmaResult } from './dilemma-result'
import { QuestionPoll } from './question-poll'
import styles from './dilemma.module.css'

const total = DILEMMAS.length
const number = (n: number) => String(n).padStart(2, '0')

function SceneArt({ artwork, preload }: { artwork: Artwork; preload: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState(false)
  const kiss = artwork === art.kiss
  const position = artwork === art.table ? '24%' : '50%'
  return <figure className={styles.painting}>
    <Image src={kiss ? '/explorer/kiss-panorama.webp' : artwork.src} alt={artwork.alt} fill
      sizes="(max-aspect-ratio: 1/1) 140svh, 100vw" preload={preload} loading={preload ? undefined : 'eager'}
      className="object-cover" style={{ objectPosition: kiss ? '73% 0%' : `${position} ${artwork.focus}%` }} />
    <button className={styles.credit}
      aria-label={`${artwork.label} 크게 보기`} aria-haspopup="dialog" onClick={() => {
        trackPractice('dilemma_art_clicked')
        setOpened(true)
        dialog.current?.showModal()
      }}>
      {artwork.label} <Maximize2 size={14} />
    </button>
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
  const [featured, setFeatured] = useState<number | null>(0)
  if (code) return <DilemmaRun key={code} code={code} />
  return <DilemmaRun key={featured ?? 'portrait'} code={null}
    single={featured === null ? undefined : total + featured} onPick={setFeatured} />
}

export function SingleQuestion({ index }: { index: number }) {
  return <div className="min-h-dvh bg-[#17150f] text-[#fff8e9]">
    <header className={styles.singleHeader}>
      <Link href="/" className="flex min-h-11 items-center gap-2" onClick={() => trackPractice('question_home_clicked')}><ArrowLeft size={16} /> 오늘의철학</Link>
      <span>한 장면 · 두 번의 선택</span>
    </header>
    <main><DilemmaRun code={null} single={index} /></main>
  </div>
}

function DilemmaRun({ code, single, onPick }: {
  code: string | null
  single?: number
  onPick?: (index: number | null) => void
}) {
  // Each scene has three beats: a choice, a changed circumstance, a reflection.
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Choice[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const lastStep = useRef<number | null>(null)
  const index = single ?? Math.floor(step / 3)
  const phase = step % 3
  const progress = single === undefined ? index : phase
  const finished = single === undefined && index === total
  const cover = !finished
  const scene = single === undefined ? DILEMMAS[index] : QUESTIONS[single]
  const spotlight = single !== undefined ? SPOTLIGHT[single - total] : undefined
  const nextSpot = spotlight ? (SPOTLIGHT.indexOf(spotlight) + 1) % SPOTLIGHT.length : 0
  const offset = single === undefined ? index * 2 : 0
  const first = answers[offset]
  const second = answers[offset + 1]
  const friend = code ? decodeInvite(code) : null

  useEffect(() => {
    // The server renders the solo entry before hydration reads the invitation.
    if ((onPick || single === undefined) && code !== readInvite()) return
    if (lastStep.current === step) return
    if (lastStep.current === null && code && code !== 'invalid') trackPractice('dilemma_invite_viewed')
    if (lastStep.current !== null) {
      heading.current?.focus({ preventScroll: true })
      heading.current?.closest('section')?.scrollIntoView?.({ block: 'start' })
    }
    const entering = lastStep.current === null
    lastStep.current = step
    if (onPick && spotlight) {
      if (entering) trackPractice('spotlight_viewed', { topic: spotlight.slug })
      if (phase === 2) trackPractice('spotlight_completed', { topic: spotlight.slug })
    } else if (single !== undefined) {
      if (entering) trackPractice('question_viewed', { entry: new URLSearchParams(location.search).get('via') === 'share' })
      if (phase === 2) trackPractice('question_completed')
    } else if (finished) {
      trackPractice('dilemma_completed')
      trackPractice(code && code !== 'invalid' ? 'dilemma_comparison_viewed' : 'dilemma_portrait_viewed')
    } else if (phase === 0) trackPractice('dilemma_viewed', { round: index + 1 })
    else if (phase === 1) trackPractice('dilemma_followup_viewed', { round: index + 1 })
    else trackPractice('dilemma_round_completed', { round: index + 1 })
  }, [code, finished, index, onPick, phase, single, spotlight, step])

  function choose(choice: Choice) {
    if (onPick && spotlight) trackPractice(phase === 0 ? 'spotlight_choice_clicked' : 'spotlight_followup_clicked', { topic: spotlight.slug })
    else if (single !== undefined) trackPractice('question_choice_clicked')
    else trackPractice(phase === 0 ? 'dilemma_choice_clicked' : 'dilemma_followup_clicked', { round: index + 1 })
    setAnswers([...answers.slice(0, offset + phase), choice])
    setStep(step + 1)
  }

  function switchQuestion(target: number | null) {
    if (target === null) trackPractice('spotlight_portrait_clicked')
    else trackPractice('spotlight_switch_clicked', { topic: SPOTLIGHT[target].slug })
    onPick?.(target)
    requestAnimationFrame(() => {
      const title = document.getElementById('dilemma-title')
      title?.focus({ preventScroll: true })
      title?.closest('section')?.scrollIntoView?.({ block: 'start' })
    })
  }

  return (
    <section aria-labelledby="dilemma-title" data-private data-cover={cover || undefined}
      className={`ph-no-capture ph-mask ${styles.book} ${cover ? styles.cover : `scroll-mt-16 ${styles.result}`}`}>
      {cover && <SceneArt key={step - (phase === 2 ? 1 : 0)} artwork={phase === 0 ? scene.art : scene.followupArt} preload={step === 0} />}
      <div className={cover ? styles.panel : undefined}>
      {onPick && spotlight && phase === 0 ? (
        <div role="group" aria-label="오늘의 세 질문" className={styles.selector}>
          {SPOTLIGHT.map((item, i) => <button key={item.slug} type="button"
            aria-pressed={item === spotlight} onClick={() => { if (item !== spotlight) switchQuestion(i) }}>
            {item.theme}
          </button>)}
        </div>
      ) : <>
      <div className={cover ? styles.eyebrow : 'flex items-center justify-between text-xs tracking-widest'}>
        <span>오늘의 딜레마 · {finished ? '돌아보기' : scene.theme}</span>
        {single === undefined ? <span className="font-serif tabular-nums"><b>{number(Math.min(index + 1, total))}</b> / {number(total)}</span> :
          <span>{['첫 선택', '한 가지 더', '돌아보기'][phase]}</span>}
      </div>
      <div aria-hidden="true" className={cover ? styles.progress : 'mt-3 flex gap-1'}>
        {Array.from({ length: single === undefined ? total : 2 }, (_, i) =>
          <span key={i} data-active={i <= progress || undefined} className={`h-0.5 flex-1 ${i <= progress ? 'bg-[#985334]' : 'bg-[#ded8ca]'}`} />)}
      </div>
      </>}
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
          <div className={`mt-4 grid grid-cols-2 gap-1 ${styles.pair}`} aria-hidden="true">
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
          <p className="mt-6 break-keep text-base leading-8">{'reflection' in scene ? scene.reflection : scene.insights[first][second]}</p>
          <QuestionPoll key={scene.slug} slug={scene.slug} first={first} second={second} />
          {single !== undefined ? <>
            <p className="mt-4 border-l-2 border-[#ffdb96] pl-4 font-serif leading-7">{scene.conversation}</p>
            {spotlight ? (
              onPick ? <button className={styles.next} onClick={() => switchQuestion(nextSpot)}>
                다음 질문 · {SPOTLIGHT[nextSpot].theme} <ArrowRight size={18} />
              </button> : <Link className={styles.next} href={`/question/${SPOTLIGHT[nextSpot].slug}`}
                onClick={() => trackPractice('question_next_clicked')}>
                다음 질문 · {SPOTLIGHT[nextSpot].theme} <ArrowRight size={18} />
              </Link>
            ) : <Link href="/guess" className={styles.next} onClick={() => trackPractice('question_quiz_clicked')}>친구 퀴즈 7문제 만들기 <ArrowRight size={17} /></Link>}
          </> : <button className={styles.next} onClick={() => { trackPractice('dilemma_next_clicked', { round: index + 1 }); setStep(step + 1) }}>
            {index === total - 1 ? (friend ? '친구와 내 답 비교하기' : '내 선택 모아보기') : '다음 딜레마'} <ArrowRight size={18} />
          </button>}
        </> : <div className={styles.choices}>
            {([0, 1] as const).map(choice => (
              <button key={choice} className={styles.option} onClick={() => choose(choice)}>
                <span aria-hidden="true" className="font-serif text-xl italic">{choice ? 'B' : 'A'}</span>
                {scene.options[choice]}
                <ArrowRight size={17} strokeWidth={1.5} className="ml-auto shrink-0" />
              </button>
            ))}
        </div>}
        {!finished && phase !== 1 && <div className={styles.tools}>
          <SocialLink kind="question" compact reply={single !== undefined && !onPick}
            path={`/question/${scene.slug}?via=share`} text={`너라면 어떻게 할래? ${scene.question.replace('\n', ' ')}`} />
          <a href={`/questions/${scene.slug}-story.jpg`} download={`오늘의철학-${scene.slug}.jpg`}
            onClick={() => trackPractice('question_story_clicked')}><ImageDown size={16} /> 스토리 카드 저장</a>
        </div>}
        {step === 0 && !(spotlight && onPick) && <p className={`mt-1 text-center text-xs leading-5 text-muted ${styles.hint}`}>{single !== undefined ? '로그인 없이 한 문제 · 답은 자동으로 전송되지 않아요.' :
          <>로그인 없이 7문항 · {friend ? '내 답은 자동으로 전송되지 않아요.' : '끝에서 나의 가치관 초상화를 만나요.'}</>}</p>}
        {!finished && step > 0 && <button className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-muted" onClick={() => {
            if (single !== undefined) trackPractice('question_back_clicked')
            else trackPractice('dilemma_back_clicked', { round: index + 1 })
            setStep(step - 1)
          }}><ArrowLeft size={14} /> 이전으로</button>}
        {spotlight && !onPick && phase === 2 && <Link href="/guess" className={styles.switchMode}
          onClick={() => trackPractice('question_quiz_clicked')}>친구 퀴즈 만들기 <ArrowRight size={15} /></Link>}
        {onPick && phase !== 1 && (spotlight || step === 0) && (
          <button className={styles.switchMode} onClick={() => switchQuestion(spotlight ? null : 0)}>
            {spotlight ? '나의 가치관 알아보기 · 7문항' : '오늘의 세 질문으로'} <ArrowRight size={15} />
          </button>
        )}
      </div>
      </div>
      {cover && (onPick || single === undefined) && <a href="#collection" className={styles.discover} onClick={() => trackPractice('home_collection_clicked')}>
        다른 이야기 둘러보기 <ChevronDown size={17} strokeWidth={1.5} />
      </a>}
    </section>
  )
}
