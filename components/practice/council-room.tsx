'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { COUNCIL, isCouncil, type Council, type Speaker } from '@/lib/council'
import { practiceAnalyticsHeaders, trackPractice } from '@/lib/posthog/practice-events'
import { PhilosophyDialogue } from './philosophy-dialogue'

const example = {
  concern: '연봉은 좋은데 퇴근하면 아무것도 할 힘이 없어요. 회사를 그만둘까요?',
  council: {
    tension: '지친 몸을 회복하는 일과 내가 원하는 일을 찾는 일은 다른 선택으로 이어질 수도 있어요.',
    socrates: {
      view: '회사를 그만두고 싶다는 말에는 지금의 생활 방식을 멈추고 싶다는 뜻도 담길 수 있어요. 둘을 나눠 볼까요?',
      question: '정시에 퇴근하고 저녁을 온전히 쓸 수 있어도 떠나고 싶나요?',
    },
    epicurus: {
      view: '높은 연봉이 덜어 주는 걱정도, 매일 저녁 잃고 있는 휴식도 있어요. 한쪽의 값만 세면 다른 쪽의 무게를 놓치기 쉬워요.',
      question: '지금 수입 덕에 누리는 것 중 편안한 저녁과 바꿔도 좋을 게 있나요?',
    },
    nietzsche: {
      view: '쉬고 나서도 남는 질문이 있어요. 남들이 부러워하는 조건을 빼고도 이 일을 내 삶의 일부로 고르고 싶은지예요.',
      question: '아무도 직함이나 연봉을 모른다면, 그래도 계속하고 싶은 일이 있나요?',
    },
  },
}

type Reading = { concern: string; council: Council }
const action = 'flex min-h-12 w-full items-center justify-between gap-3 bg-[#293c32] px-5 py-3 text-left text-sm text-white hover:bg-[#415448] disabled:opacity-50'

export function CouncilRoom() {
  const [draft, setDraft] = useState('')
  const [reading, setReading] = useState<Reading | null>(null)
  const [urgent, setUrgent] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [speaker, setSpeaker] = useState<Speaker | null>(null)
  const request = useRef<AbortController | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const conversation = useRef<HTMLDivElement>(null)
  const viewed = useRef(false)

  useEffect(() => {
    if (!viewed.current) trackPractice('council_viewed')
    viewed.current = true
    return () => {
      request.current?.abort()
      request.current = null
    }
  }, [])

  useEffect(() => {
    const target = speaker ? conversation.current : result.current
    target?.focus({ preventScroll: true })
    target?.scrollIntoView?.({ block: 'start' })
  }, [reading, urgent, speaker])

  function edit() {
    trackPractice('council_edit_clicked')
    setReading(null)
    setUrgent(false)
    setSpeaker(null)
    setError('')
    requestAnimationFrame(() => input.current?.focus())
  }

  async function submit() {
    const concern = draft.trim()
    if (!concern || request.current) return
    const controller = new AbortController()
    request.current = controller
    setError('')
    setPending(true)
    trackPractice('council_submitted')
    const timeout = setTimeout(() => controller.abort(), 30000)
    try {
      const response = await fetch('/api/prescription/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...practiceAnalyticsHeaders() },
        body: JSON.stringify({ mode: 'council', concern }),
        signal: controller.signal,
      })
      if (request.current !== controller) return
      if (response.status === 429) {
        trackPractice('council_failed', { reason: 'request_failed' })
        setError('요청 한도에 도달했어요. 최대 10분 뒤 다시 시도하거나 예시를 읽어보세요.')
        return
      }
      if (!response.ok) throw new Error('Council unavailable')
      const data = await response.json()
      if (request.current !== controller) return
      if (data?.urgent === true) setUrgent(true)
      else if (isCouncil(data?.council)) setReading({ concern, council: data.council })
      else throw new Error('Incomplete council')
      trackPractice('council_completed')
    } catch {
      if (request.current !== controller) return
      const timedOut = controller.signal.aborted
      trackPractice('council_failed', { reason: timedOut ? 'timeout' : 'request_failed' })
      setError(timedOut ? '시간이 오래 걸려 요청을 멈췄어요. 다시 시도해 주세요.' : '세 관점을 불러오지 못했어요. 적은 글은 그대로 있으니 잠시 후 다시 시도해 주세요.')
    } finally {
      clearTimeout(timeout)
      if (request.current === controller) {
        request.current = null
        setPending(false)
      }
    }
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-background px-6 pb-16 text-[#293c32] shadow-2xl">
      <header className="flex min-h-16 items-center justify-between border-b border-[#35463d]/20">
        <Link href="/" prefetch={false} onClick={() => trackPractice('council_home_clicked')} className="inline-flex min-h-11 items-center gap-2 font-serif">
          <ArrowLeft size={17} /> 오늘의철학
        </Link>
        <span className="text-xs tracking-widest text-muted">한 가지 고민 · 세 가지 관점</span>
      </header>
      <main className="ph-no-capture ph-mask break-keep" data-private>
        <h1 className="mt-6 font-serif text-3xl tracking-tight">철학자 회의실</h1>
        {!reading && !urgent ? <>
          <p className="mt-3 text-sm leading-6">세 철학자의 서로 다른 시선을 따라가며 마음에 걸리는 질문 하나를 골라보세요.</p>
          <div className="my-5 grid grid-cols-3 gap-1">
            {COUNCIL.map(member => <figure key={member.id} className="relative isolate overflow-hidden bg-[#484136]">
              <Image src={`/explorer/${member.id}-pd.webp`} width={400} height={540} sizes="(max-width: 448px) 30vw, 130px" alt="" preload className="aspect-[.78] w-full object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-1 pb-2 pt-7 text-center text-white">
                <span className="block font-serif text-[clamp(13px,3.9vw,16px)]">{member.name}</span>
                <span className="block pt-0.5 text-[11px] tracking-wider text-[#f3d6a7]">{member.lens}</span>
              </figcaption>
            </figure>)}
          </div>
          <form className="mt-4" onSubmit={event => { event.preventDefault(); void submit() }}>
            <div className="flex items-baseline justify-between">
              <label htmlFor="council-concern" className="font-serif text-lg">어떤 고민을 꺼내볼까요?</label>
              <span className="text-xs text-muted">{draft.length} / 1000</span>
            </div>
            <textarea id="council-concern" ref={input} maxLength={1000} rows={3} value={draft} disabled={pending}
              onChange={event => setDraft(event.target.value)} placeholder="예를 들어, 하고 싶은 일과 잘하는 일이 달라요."
              className="mt-3 block w-full resize-y border border-[#35463d]/40 bg-[#fffdf8] p-4 text-base leading-7 outline-offset-2" />
            <p className="my-3 text-xs leading-5 text-muted">제출하면 AI 제공자 Anthropic에 고민을 보내요. 이름이나 연락처는 빼주세요. 계정에는 저장하지 않아요.</p>
            <button className={action} type="submit" disabled={!draft.trim() || pending}>
              {pending ? '세 관점을 정리하고 있어요…' : 'AI로 회의 열기'} <ArrowRight size={16} />
            </button>
            {pending && <button type="button" className="min-h-11 text-sm underline underline-offset-4" onClick={() => {
              trackPractice('council_cancel_clicked')
              request.current?.abort()
              request.current = null
              setPending(false)
            }}>기다리기 중단</button>}
            {error && <p role="alert" className="mt-3 text-sm leading-6 text-[#914525]">{error}</p>}
          </form>
          <button className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 text-sm underline underline-offset-4 disabled:opacity-50" disabled={pending} onClick={() => {
            trackPractice('council_example_clicked')
            setReading(example)
          }}>고민을 보내지 않고 퇴사 고민 예시 보기</button>
          <p className="mt-3 border-t border-[#35463d]/20 pt-4 text-xs leading-6 text-muted">로그인 없이 이용할 수 있어요. AI 해설은 실제 발언이나 전문 상담이 아니에요. AI 처방·대화와 합쳐 IP당 10분에 5회까지 요청할 수 있어요.</p>
        </> : <div ref={result} tabIndex={-1} className="mt-5 scroll-mt-5 outline-none">
          {urgent && <section role="alert" className="border-y border-[#985334]/40 py-6">
            <h2 className="font-serif text-xl">지금은 안전이 먼저예요.</h2>
            <p className="mt-4 leading-8">당장 다칠 위험이 있다면 안전한 곳으로 이동하고 가까운 사람에게 함께 있어 달라고 해주세요. 한국에서는 112 또는 119로, 다른 지역에서는 현지 긴급전화로 도움을 요청하세요.</p>
            <p className="mt-3 leading-8">자살 생각으로 힘들다면 한국에서는 자살예방 상담전화 109로도 연락할 수 있어요.</p>
          </section>}
          {reading && <>
            <p className="text-xs tracking-widest text-[#914525]">{reading === example ? '미리 작성한 예시 · 실제 인용 아님' : 'AI가 구성한 해석 · 실제 인용 아님'}</p>
            <p className="mt-3 whitespace-pre-wrap break-words font-serif text-xl leading-8">{reading.concern}</p>
            <div className="mt-5 border-l-2 border-[#985334] bg-[#eee9db] p-4">
              <h2 className="text-xs tracking-widest text-[#82462b]">의견이 갈리는 지점</h2>
              <p className="mt-2 break-words text-sm leading-7">{reading.council.tension}</p>
            </div>
            {COUNCIL.map((member, i) => (
              <section key={member.id} className="border-b border-[#35463d]/20 py-6">
                <h2 className="flex items-center gap-3 font-serif text-xl">
                  <Image src={`/explorer/${member.id}-pd.webp`} width={52} height={64} alt="" className="h-16 w-[52px] object-cover" />
                  <span>
                    <span className="mb-1 block font-sans text-xs tracking-widest text-[#985334]">0{i + 1} · {member.lens}</span>
                    {member.name}
                  </span>
                </h2>
                <p className="mt-3 break-words text-sm leading-7">{reading.council[member.id].view}</p>
                <p className="mt-3 break-words font-serif text-lg leading-8">{reading.council[member.id].question}</p>
                {!speaker && <button aria-label={`${member.name}의 질문으로 대화하기`} onClick={() => {
                  trackPractice('council_perspective_clicked')
                  trackPractice('dialogue_started', { entry: false })
                  setSpeaker(member)
                }} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm text-[#87482a] underline underline-offset-4">
                  이 질문으로 대화하기 <ArrowRight size={15} />
                </button>}
              </section>
            ))}
            {speaker && <div ref={conversation} tabIndex={-1} className="scroll-mt-5 outline-none">
              <PhilosophyDialogue concern={reading.concern} context={`${speaker.name}의 관점: ${reading.council[speaker.id].view}`} openingQuestion={reading.council[speaker.id].question} />
              <button className="min-h-11 text-sm underline underline-offset-4" onClick={() => {
                trackPractice('council_reselect_clicked')
                setSpeaker(null)
              }}>대화와 메모를 지우고 다른 질문 고르기</button>
            </div>}
          </>}
          <button onClick={edit} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4">
            <ArrowLeft size={15} /> {reading === example ? '내 고민 적기' : '고민 다시 적기'}
          </button>
          {speaker && <p className="text-xs leading-5 text-muted">다시 적으면 이 대화와 메모는 사라져요.</p>}
        </div>}
      </main>
      <Link href="/profile" prefetch={false} onClick={() => trackPractice('council_profile_clicked')} className="mt-5 inline-flex min-h-11 items-center gap-2 text-xs text-muted">
        로그인과 내 기록은 프로필에서 <ArrowRight size={14} />
      </Link>
    </div>
  )
}
