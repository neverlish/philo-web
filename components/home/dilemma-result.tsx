import { Copy, ImageDown, Share2 } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { dilemmaInviteUrl } from '@/lib/dilemma-invite'
import { compareDilemmas, portrait } from '@/lib/dilemma-results'
import type { Choice } from '@/lib/dilemmas'
import { trackPractice } from '@/lib/posthog/practice-events'
import { renderPortrait } from '@/lib/portrait-image'
import styles from './dilemma.module.css'

const subscribeOnce = () => () => {}

function Invitation({ answers }: { answers: Choice[] }) {
  const canShare = useSyncExternalStore(subscribeOnce, () => typeof navigator.share === 'function', () => false)
  const [status, setStatus] = useState<'ready' | 'pending' | 'copied' | 'manual' | 'cancelled'>('ready')
  const [manualUrl, setManualUrl] = useState('')

  async function send(native: boolean) {
    const url = dilemmaInviteUrl(window.location.origin, answers)
    trackPractice(native ? 'dilemma_share_clicked' : 'dilemma_link_clicked')
    setStatus('pending')
    try {
      if (native) {
        await navigator.share({ title: '오늘의철학', text: '일곱 가지 딜레마, 우리 생각은 어디서 갈릴까?', url })
        trackPractice('dilemma_share_completed')
        setStatus('ready')
      } else {
        await navigator.clipboard.writeText(url)
        trackPractice('dilemma_link_copied')
        setStatus('copied')
      }
    } catch (error) {
      if (native && error instanceof Error && error.name === 'AbortError') {
        setStatus('cancelled')
        return
      }
      trackPractice(native ? 'dilemma_share_failed' : 'dilemma_copy_failed')
      setManualUrl(url)
      setStatus('manual')
    }
  }

  return (
    <div className="my-3">
      <h2 className="font-serif text-lg">내 답으로 친구 초대하기</h2>
      <p className="mt-1 break-keep text-xs leading-5 text-muted">링크를 아는 사람은 누구나 내 답 14개를 볼 수 있어요.</p>
      <div className="mt-2 flex gap-2">
        {canShare && <button disabled={status === 'pending'} className={styles.share} onClick={() => send(true)}><Share2 size={16} /> 공유하기</button>}
        <button disabled={status === 'pending'} className={styles.share} onClick={() => send(false)}><Copy size={16} /> 초대 링크 복사</button>
      </div>
      <div role="status" className="text-sm leading-6">
        {status === 'copied' && <p className="mt-3">복사했어요. 친구에게 링크를 보내보세요.</p>}
        {status === 'cancelled' && <p className="mt-3">공유를 취소했어요.</p>}
        {status === 'manual' && <label className="mt-3 block">아래 링크를 직접 복사해 주세요.
          <input readOnly onFocus={event => event.target.select()} value={manualUrl} className="mt-2 w-full border border-[#35463d]/40 bg-white p-3" />
        </label>}
      </div>
    </div>
  )
}

function PortraitActions({ result }: { result: ReturnType<typeof portrait> }) {
  const [image, setImage] = useState<File | null>(null)
  const [status, setStatus] = useState('')
  const [sharing, setSharing] = useState(false)

  // Prepare the file before tapping so mobile share keeps the user gesture.
  useEffect(() => {
    let active = true
    renderPortrait(result).then(file => {
      if (active) setImage(file)
    }).catch(() => {
      if (active) setStatus('이미지를 만들 수 없어요. 화면을 캡처해 주세요.')
    })
    return () => { active = false }
  }, [result])

  function download() {
    if (!image) return
    trackPractice('portrait_download_clicked')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(image)
    link.download = image.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    setStatus('이미지 다운로드를 요청했어요.')
  }

  async function share() {
    if (!image || sharing) return
    trackPractice('portrait_share_clicked')
    setSharing(true)
    setStatus('')
    try {
      await navigator.share({ files: [image] })
      trackPractice('portrait_share_completed')
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      trackPractice('portrait_share_failed')
      setStatus('이미지를 저장한 뒤 직접 공유해 주세요.')
    } finally {
      setSharing(false)
    }
  }

  return <>
    <div className="flex justify-center gap-6 border-b border-[#35463d]/20 text-sm">
      <button className="flex min-h-11 items-center gap-2 disabled:opacity-50" disabled={!image} onClick={download}>
        <ImageDown size={16} /> 초상화 저장
      </button>
      {image && typeof navigator.share === 'function' && navigator.canShare?.({ files: [image] }) &&
        <button disabled={sharing} className="flex min-h-11 items-center gap-2" onClick={share}><Share2 size={16} /> 이미지 공유</button>}
    </div>
    {status && <p role="status" className="mt-2 text-center text-xs text-muted">{status}</p>}
  </>
}

function Portrait({ result }: { result: ReturnType<typeof portrait> }) {
  return (
    <>
    <div className={styles.portrait}>
      <figure className="relative aspect-[3.6] overflow-hidden">
        <Image src={result.artwork.src} unoptimized fill alt={result.artwork.alt} className="object-cover"
          style={{ objectPosition: `50% ${result.artwork.focus}%` }} />
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pb-1 pt-4 text-right text-[10px] text-white">{result.artwork.label}</figcaption>
      </figure>
      <div className="px-4 pb-4 pt-2">
        <p className="text-xs tracking-[.18em] text-[#f1ce9b]">오늘의철학 · 나의 가치관 초상화</p>
        <h2 className="mt-3 text-balance font-serif text-[23px] leading-snug">{result.title}</h2>
        <p className="mt-2 text-sm text-[#d8e2d7]">일곱 장면 중 {result.changes}곳에서 선택이 달라졌어요.</p>
        {result.highlights.map(scene => (
          <div key={scene.theme} className="mt-3 border-t border-white/25 pt-2">
            <p className="text-xs text-[#f1ce9b]">{scene.changed ? '마음이 바뀐 순간' : '지켜낸 선택'} · {scene.theme}</p>
            <p className="mt-1 break-keep text-sm leading-6">{scene.insight}</p>
          </div>
        ))}
      </div>
    </div>
    <PortraitActions result={result} />
    </>
  )
}

function Comparison({ result }: { result: ReturnType<typeof compareDilemmas> }) {
  const { matches, followupMatches, talkingPoint } = result
  return (
    <div className="mt-5 border-y border-[#35463d]/30 py-5">
      <p className="font-serif text-xl">첫 선택이 <strong className="text-[#914525]">7개 중 {matches}개</strong> 같아요.</p>
      <p className="mt-2 break-keep text-sm leading-6 text-muted">
        {matches ? `같은 꼬리 질문 ${matches}개 중 ${followupMatches}개에서 같은 답을 골랐어요.` : '첫 선택이 모두 달라서 서로 다른 꼬리 질문을 받았어요.'}
      </p>
      <div className="mt-5 bg-[#ede9dc] p-4">
        <p className="text-xs tracking-wider text-[#754227]">
          {!talkingPoint.sameStart ? '처음부터 갈린 생각' : talkingPoint.sameFollowup ? '같은 답, 같은 이유일까요?' : '같이 시작해 갈라진 순간'} · {talkingPoint.item.theme}
        </p>
        <p className="mt-2 break-keep font-serif text-lg leading-8">“{talkingPoint.item.conversation}”</p>
      </div>
    </div>
  )
}

export function DilemmaResult({ answers, friend }: { answers: Choice[]; friend: Choice[] | null }) {
  const result = useMemo(() => portrait(answers), [answers])
  const comparison = friend ? compareDilemmas(answers, friend) : null
  const details = useRef<HTMLHeadingElement>(null)

  return <>
    {comparison ? <>
      <Comparison result={comparison} />
      <button className="inline-flex min-h-11 items-center text-sm underline underline-offset-4" onClick={() => {
        trackPractice('dilemma_comparison_details_clicked')
        details.current?.focus({ preventScroll: true })
        details.current?.scrollIntoView({ block: 'start' })
      }}>장면별로 둘의 답 보기 ↓</button>
    </> : <Portrait result={result} />}
    <Invitation answers={answers} />
    {comparison && <Portrait result={result} />}
    <p className="mt-4 text-xs leading-5 text-muted">이번 일곱 장면만 돌아본 기록이에요. 성격이나 관계를 평가하는 점수는 아니에요.</p>
    <h2 ref={details} tabIndex={-1} className="mt-7 scroll-mt-20 font-serif text-xl outline-none">{friend ? '둘의 답 나란히 보기' : '장면별로 돌아보기'}</h2>
    <ol className="mt-3 divide-y divide-[#35463d]/20 border-y border-[#35463d]/20">
      {result.scenes.map((scene, i) => {
        const row = comparison?.rows[i]
        return (
          <li key={scene.theme} className="py-5">
            <p className="flex items-baseline justify-between gap-2 text-xs text-muted">
              <span>0{i + 1} · {scene.theme}</span>
              {row && <span className="text-[#914525]">{!row.sameStart ? '다른 첫 선택' : row.sameFollowup ? '두 번 모두 일치' : '꼬리 질문에서 갈림'}</span>}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Image src={scene.art.src} width={66} height={66} alt="" className="size-[66px] shrink-0 object-cover" style={{ objectPosition: `50% ${scene.art.focus}%` }} />
              <p className="break-keep font-serif leading-7">{scene.question.replace('\n', ' ')}</p>
            </div>
            {friend ? <>
              <div className="mt-3 grid grid-cols-2 divide-x divide-[#35463d]/25">
                {[answers, friend].map((choices, side) => {
                  const first = choices[i * 2], second = choices[i * 2 + 1]
                  return <div key={side} className="break-keep text-sm leading-6 first:pr-3 last:pl-3">
                    <strong className="text-xs">{side ? '친구' : '나'}</strong>
                    <p>{scene.options[first]}</p>
                    <p className="my-2 text-xs leading-5 text-muted">{scene.followups[first]}</p>
                    <p>→ {scene.options[second]}</p>
                  </div>
                })}
              </div>
              <p className="mt-4 break-keep text-sm leading-6 text-[#87482a]">“{scene.conversation}”</p>
            </> : <>
              <p className="mt-2 break-keep text-sm leading-6 text-muted">{scene.followups[scene.first]}</p>
              <p className="mt-2 text-sm">{!scene.changed ? `두 번 모두 · ${scene.options[scene.first]}` : <>{scene.options[scene.first]} → <strong className="text-[#914525]">{scene.options[scene.second]}</strong></>}</p>
              <p className="mt-2 break-keep text-sm leading-6">{scene.insight}</p>
            </>}
          </li>
        )
      })}
    </ol>
  </>
}
