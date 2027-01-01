'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { SocialLink, useSocialInvite } from '@/components/share/social-link'
import { DILEMMAS, type Choice } from '@/lib/dilemmas'
import { trackPractice } from '@/lib/posthog/practice-events'
import { guessPath, readGuess } from '@/lib/social-invite'
import styles from './dilemma.module.css'

const title = '너는 나를 얼마나 잘 알아?'

export function QuizInvitation({ answers, reply }: { answers: Choice[]; reply?: boolean }) {
  return <div className="my-5 border-y border-[#35463d]/25 py-4">
    <h2 className="font-serif text-xl">{title}</h2>
    <p className="mt-2 break-keep text-sm leading-6">친구가 내 첫 선택 7개를 맞혀 봐요. 링크를 아는 누구나 답을 볼 수 있어요.</p>
    <SocialLink kind="guess" path={guessPath(answers)} text={`${title} 내가 고른 답 7개 중 몇 개 맞힐지 궁금해!`} reply={reply} />
  </div>
}

export function FriendQuiz() {
  const code = useSocialInvite('guess')
  return <div className="mx-auto min-h-dvh max-w-md px-6 pb-12 text-[#293c32]">
    <header className="flex items-center justify-between border-b border-current/20 py-2 text-sm">
      <Link href="/" className="flex min-h-11 items-center gap-2" onClick={() => trackPractice('guess_home_clicked')}><ArrowLeft size={16} /> 오늘의철학</Link>
      <span className="font-serif">친구 퀴즈</span>
    </header>
    <main className="ph-mask ph-no-capture" data-private>
      {code === undefined ? <p className="mt-8 font-serif text-2xl">{title}</p> :
        <QuizRun key={code} code={code} />}
    </main>
    <Link href="/profile" className="mt-4 flex min-h-11 items-center gap-2 text-xs text-muted" onClick={() => trackPractice('guess_profile_clicked')}>로그인과 내 기록 <ArrowRight size={14} /></Link>
  </div>
}

function QuizRun({ code }: { code: string | null }) {
  const [answers, setAnswers] = useState<Choice[]>([])
  const [reply, setReply] = useState(false)
  const last = useRef<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const friend = useMemo(() => !reply && code ? readGuess(code) : null, [code, reply])
  const index = answers.length
  const scene = DILEMMAS[index]
  const matches = answers.filter((answer, i) => answer === friend?.[i]).length
  const surprise = DILEMMAS.findIndex((_, i) => friend?.[i] !== answers[i])

  useEffect(() => {
    const step = `${reply}-${index}`
    if (last.current === step) return
    if (last.current === null) {
      trackPractice(friend ? 'guess_invite_viewed' : code ? 'guess_invalid_viewed' : 'guess_viewed')
    } else {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView?.({ block: 'start' })
    }
    last.current = step
    if (!scene) trackPractice(friend ? 'guess_result_viewed' : 'guess_completed', { entry: !!friend || reply })
  }, [code, friend, index, reply, scene])

  function back() {
    trackPractice(scene ? 'guess_back_clicked' : 'guess_edit_clicked')
    setAnswers(answers.slice(0, -1))
  }

  return <section className={styles.book}>
    {code && !friend && !reply && <p role="status" className="mb-4 text-sm">퀴즈 링크가 올바르지 않아요. 새 링크를 받거나 직접 만들어 보세요.</p>}
    <div className="flex items-center justify-between text-xs tracking-wider text-[#884528]">
      <span>{friend ? '친구의 선택 맞히기' : reply ? '이번엔 내 문제 만들기' : '내 문제 만들기'}</span>
      <span className="font-serif">0{Math.min(7, index + 1)} / 07</span>
    </div>
    <div className="mt-3 flex gap-1" aria-hidden="true">
      {DILEMMAS.map((item, i) => <span key={item.theme} className={`h-0.5 flex-1 ${i <= index ? 'bg-[#985334]' : 'bg-[#ded8ca]'}`} />)}
    </div>
    <div key={index} className={styles.page}>
      <h1 ref={heading} tabIndex={-1} className="mt-5 scroll-mt-32 whitespace-pre-line break-keep font-serif text-[clamp(21px,6.5vw,27px)] leading-[1.5] outline-none">
        {scene ? scene.question : friend ? `7개 중 ${matches}개를 맞혔어요.` : '친구에게 낼 문제가 완성됐어요.'}
      </h1>
      {scene ? <>
        <p className="mt-2 text-sm leading-6">{friend ? '친구라면 어느 쪽을 골랐을까요?' : '내가 고른 답을 친구가 맞혀 보는 퀴즈예요.'}</p>
        <figure className="my-4">
          <div className="relative aspect-[1.85] bg-[#e7e1d4]">
            <Image fill src={scene.art.src} alt={scene.art.alt} sizes="(max-width: 448px) calc(100vw - 48px), 400px" className="object-cover" style={{ objectPosition: `50% ${scene.art.focus}%` }} />
          </div>
          <figcaption className="mt-1 text-right text-[10px] text-muted">{scene.art.label}</figcaption>
        </figure>
        <div className="space-y-2.5">
          {([0, 1] as const).map(choice => <button key={choice} className={styles.option} onClick={() => {
            trackPractice('guess_choice_clicked', { entry: !!friend })
            setAnswers([...answers, choice])
          }}>
            <span aria-hidden="true" className="font-serif text-xl italic">{choice ? 'B' : 'A'}</span>
            {scene.options[choice]} <ArrowRight size={16} className="ml-auto" />
          </button>)}
        </div>
        <p className="mt-4 text-center text-xs leading-5 text-muted">{friend ? '일곱 번 고르면 정답 공개 · 결과는 자동 전송되지 않아요.' : '로그인 없이 7문항 · 꼬리 질문은 없어요.'}</p>
        {index > 0 && <button className="mt-2 flex min-h-11 items-center gap-2 text-sm" onClick={back}><ArrowLeft size={14} /> 이전 문제</button>}
      </> : <>
        {friend ? <>
          <div className="mt-5 border-l-2 border-[#985334] bg-[#eee9db] p-4">
            {surprise >= 0 ? <>
              <p className="text-xs text-[#884528]">예상 밖의 선택 · {DILEMMAS[surprise].theme}</p>
              <p className="my-2 text-sm leading-6">내 예상 · {DILEMMAS[surprise].options[answers[surprise]]}<br />친구의 선택 · {DILEMMAS[surprise].options[friend[surprise]]}</p>
              <p className="break-keep font-serif text-lg leading-8">{DILEMMAS[surprise].conversation}</p>
            </> : <p className="font-serif text-lg leading-8">모두 맞혔네요. 어떤 답이 가장 쉽게 떠올랐나요?</p>}
          </div>
          <button className={styles.next} onClick={() => {
            trackPractice('guess_reply_clicked')
            setAnswers([])
            setReply(true)
          }}>이번엔 내 문제 만들기 <ArrowRight size={16} /></button>
          <p className="mt-3 break-keep text-xs leading-5 text-muted">친밀도 점수는 아니에요. 결과는 자동 전송되지 않아요.</p>
        </> : <>
          <QuizInvitation answers={answers} reply={reply} />
          <button onClick={back} className="flex min-h-11 items-center gap-2 text-sm"><ArrowLeft size={14} /> 답 수정하기</button>
        </>}
        <ol className="mt-4 divide-y divide-current/15">
          {DILEMMAS.map((item, i) => <li key={item.theme} className="py-4">
            <p className="text-xs text-[#884528]">0{i + 1} · {friend ? answers[i] === friend[i] ? '맞혔어요' : '예상과 달라요' : item.theme}</p>
            <p className="my-2 break-keep font-serif leading-7">{item.question.replace('\n', ' ')}</p>
            <p className="text-sm leading-6">{friend ? '내 예상' : '내 선택'} · {item.options[answers[i]]}</p>
            {friend && <p className="text-sm leading-6">친구의 선택 · {item.options[friend[i]]}</p>}
          </li>)}
        </ol>
      </>}
    </div>
  </section>
}
