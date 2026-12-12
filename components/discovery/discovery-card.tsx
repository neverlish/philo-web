'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { DISCOVERY_KIND_LABELS, saveDiscovery, type DiscoveryKind } from '@/lib/discoveries'
import { DISCOVERY_FALLBACKS, DISCOVERY_PROMPTS, EPISODE_LINKS } from '@/lib/discovery-prompts'
import { trackDiscovery } from '@/lib/posthog/discovery-events'

const MAX_TEXT = 140
const kindChip = 'rounded-full border border-[#88704b]/50 px-3 py-1 text-[11px] tracking-wide text-[#715b3b]'
const quietButton = 'min-h-11 text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4'
const solidButton = 'min-h-12 rounded-xl bg-[#29372f] px-5 py-3 text-sm text-[#f2f0e9] transition-all active:scale-95 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-4'

type Choice = { kind: DiscoveryKind; text: string }

// The closing moment of an exploration: one line the user confirms as their own.
// Saving is optional and local-only; skipping is a legitimate ending, not a failure.
export function DiscoveryCard({ episode }: { episode: string }) {
  const prompt = DISCOVERY_PROMPTS[episode]
  const heading = useRef<HTMLHeadingElement>(null)
  const [phase, setPhase] = useState<'choose' | 'confirm' | 'saved' | 'closed'>('choose')
  const [choice, setChoice] = useState<Choice | null>(null)
  const [customOpen, setCustomOpen] = useState(false)
  const [customText, setCustomText] = useState('')
  const [customKind, setCustomKind] = useState<DiscoveryKind | null>(null)
  const [error, setError] = useState('')
  const viewed = useRef(false)

  useEffect(() => {
    if (!viewed.current && prompt) {
      viewed.current = true
      trackDiscovery('discovery_card_viewed', { episode })
    }
  }, [episode, prompt])

  useEffect(() => {
    if (phase === 'confirm' || phase === 'saved') heading.current?.focus()
  }, [phase])

  if (!prompt || phase === 'closed') return null

  function pick(next: Choice) {
    setChoice(next)
    setError('')
    setPhase('confirm')
    trackDiscovery('discovery_option_selected', { episode, kind: next.kind })
  }

  function save() {
    if (!choice) return
    const record = saveDiscovery({ episode, kind: choice.kind, text: choice.text })
    if (record) {
      setPhase('saved')
      trackDiscovery('discovery_saved', { episode, kind: choice.kind })
    } else {
      setError('이 브라우저에 저장하지 못했어요. 한 줄은 화면에 남아 있으니 필요하면 옮겨 적어주세요.')
      trackDiscovery('discovery_storage_failed', { episode })
    }
  }

  function close(saved: boolean) {
    setPhase('closed')
    if (!saved) {
      trackDiscovery(choice ? 'discovery_completed_unsaved' : 'discovery_dismissed', { episode, kind: choice?.kind })
    }
  }

  const customReady = customText.trim().length > 0 && customKind !== null

  return (
    <section aria-labelledby="discovery-title" className="ph-no-capture ph-mask mt-12 border-t border-[#88704b]/40 pt-8" data-private>
      <p className="text-[11px] tracking-[0.18em] text-[#766347]">오늘의 한 장 · 가져가도, 두고 가도 괜찮아요</p>
      <h3 id="discovery-title" ref={heading} tabIndex={-1} className="mt-3 font-serif text-2xl leading-relaxed focus:outline-none">
        {phase === 'saved' ? '한 장을 남겼어요' : phase === 'confirm' ? '이 한 줄인가요?' : '이 질문에서 남은 것 하나'}
      </h3>

      {phase === 'choose' && <>
        <p className="mt-3 text-sm leading-7">{prompt.question} — 정답을 맞히는 자리가 아니에요. 가까운 것을 고르거나, 직접 적거나, 고르지 않아도 됩니다.</p>
        <ul className="mt-6 space-y-3">
          {[...prompt.suggestions, ...DISCOVERY_FALLBACKS].map(option => (
            <li key={option.text}>
              <button type="button" onClick={() => pick(option)} className="w-full border border-[#88704b]/35 px-5 py-4 text-left transition-colors hover:bg-[#88704b]/10 focus-visible:outline-2 focus-visible:outline-offset-2">
                <span className={kindChip}>{DISCOVERY_KIND_LABELS[option.kind]}</span>
                <span className="mt-2 block font-serif text-lg leading-8">{option.text}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5">
          {!customOpen ? (
            <button type="button" className={quietButton} onClick={() => setCustomOpen(true)}>직접 한 줄 적기</button>
          ) : (
            <div className="border border-[#88704b]/35 p-5">
              <label htmlFor="discovery-custom" className="text-sm">내 말로 한 줄 · {MAX_TEXT}자 이내</label>
              <textarea
                id="discovery-custom"
                maxLength={MAX_TEXT}
                rows={2}
                value={customText}
                onChange={event => setCustomText(event.target.value)}
                className="ph-no-capture ph-mask mt-2 block w-full border border-[#88704b]/40 bg-transparent p-3 text-base leading-7 focus-visible:outline-2"
              />
              <fieldset className="mt-4">
                <legend className="text-sm">이 한 줄에 가까운 것 하나를 골라주세요</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(Object.keys(DISCOVERY_KIND_LABELS) as DiscoveryKind[]).map(kind => (
                    <button
                      key={kind}
                      type="button"
                      aria-pressed={customKind === kind}
                      onClick={() => setCustomKind(kind)}
                      className={`${kindChip} min-h-11 px-4 py-2 text-xs ${customKind === kind ? 'bg-[#29372f] text-[#f2f0e9]' : ''}`}
                    >
                      {DISCOVERY_KIND_LABELS[kind]}
                    </button>
                  ))}
                </div>
              </fieldset>
              <button type="button" disabled={!customReady} onClick={() => pick({ kind: customKind!, text: customText.trim() })} className={`${solidButton} mt-4`}>
                이 한 줄로 정하기
              </button>
            </div>
          )}
        </div>
        <button type="button" className={`${quietButton} mt-6 text-[#766347]`} onClick={() => close(false)}>고르지 않고 마치기</button>
      </>}

      {phase === 'confirm' && choice && <>
        <div className="mt-5 border-y border-[#88704b]/50 px-1 py-6">
          {EPISODE_LINKS[episode] && (
            <figure className="mb-5">
              <Image src={EPISODE_LINKS[episode].image} alt={EPISODE_LINKS[episode].imageAlt} width={1536} height={1024} sizes="(max-width: 768px) calc(100vw - 96px), 576px" className="h-auto w-full" />
              <figcaption className="mt-2 text-[10px] text-[#766347]">이 장면에서 남기는 한 줄 · AI 생성 상상화</figcaption>
            </figure>
          )}
          <p className="text-[11px] tracking-widest text-[#715b3b]">{DISCOVERY_KIND_LABELS[choice.kind]}</p>
          <p className="mt-3 whitespace-pre-wrap break-words font-serif text-xl leading-9">{choice.text}</p>
        </div>
        <p className="mt-4 text-xs leading-6 text-[#766347]">저장은 선택이에요. 저장하면 이 브라우저에만 암호화 없이 보관되니 공용 기기에서는 저장하지 마세요. 서버나 AI로 보내지 않습니다.</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button type="button" onClick={save} className={solidButton}>이 브라우저에 저장하기</button>
          <button type="button" onClick={() => close(false)} className={quietButton}>저장하지 않고 마치기</button>
          <button type="button" onClick={() => { setPhase('choose'); setChoice(null); setError('') }} className={quietButton}>다시 고르기</button>
        </div>
        {error && <p role="alert" className="mt-4 text-sm leading-7">{error}</p>}
      </>}

      {phase === 'saved' && choice && <>
        <div className="mt-5 border-y border-[#88704b]/50 px-1 py-6">
          {EPISODE_LINKS[episode] && (
            <figure className="mb-5">
              <Image src={EPISODE_LINKS[episode].image} alt={EPISODE_LINKS[episode].imageAlt} width={1536} height={1024} sizes="(max-width: 768px) calc(100vw - 96px), 576px" className="h-auto w-full" />
              <figcaption className="mt-2 text-[10px] text-[#766347]">이 장면에서 남긴 한 줄 · AI 생성 상상화</figcaption>
            </figure>
          )}
          <p className="text-[11px] tracking-widest text-[#715b3b]">{DISCOVERY_KIND_LABELS[choice.kind]}</p>
          <p className="mt-3 whitespace-pre-wrap break-words font-serif text-xl leading-9">{choice.text}</p>
        </div>
        <p role="status" className="mt-4 text-sm leading-7">이 브라우저에 저장했어요. 다음 방문에서 지난 생각으로 다시 만날 수 있어요.</p>
        {prompt.application && (
          <div className="mt-6 border-t border-[#88704b]/30 pt-5">
            <p className="text-xs leading-6 text-[#766347]">여기서 마쳐도 괜찮아요. 혹시 이 질문이 머무는 일이 있다면 —</p>
            <Link
              href={prompt.application.path}
              prefetch={false}
              onClick={() => trackDiscovery('discovery_application_clicked', { episode })}
              className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
            >
              {prompt.application.label}로 가져가기 →
            </Link>
          </div>
        )}
      </>}
    </section>
  )
}
