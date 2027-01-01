'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowLeftRight, ArrowRight, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CardImageActions } from '@/components/share/card-image-actions'
import { SocialLink } from '@/components/share/social-link'
import { getTodayKST } from '@/lib/date'
import { gallery, type GalleryWork } from '@/lib/gallery'
import { renderExhibition, type Exhibition } from '@/lib/exhibition-image'
import { trackPractice } from '@/lib/posthog/practice-events'
import { giftPath } from '@/lib/social-invite'
import { GiftLetter } from './gift-letter'
import styles from './personal-exhibition.module.css'

function Poster({ exhibition }: { exhibition: Exhibition }) {
  const [card, setCard] = useState<{ file: File; url: string } | null>(null)
  const [failed, setFailed] = useState(false)
  const [first, second, last] = exhibition.works

  useEffect(() => {
    let active = true
    let url: string | undefined
    renderExhibition(exhibition).then(file => {
      if (!active) return
      url = URL.createObjectURL(file)
      setCard({ file, url })
      trackPractice('exhibition_card_completed')
    }).catch(() => {
      if (!active) return
      setFailed(true)
      trackPractice('exhibition_card_failed')
    })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [exhibition])

  return <div>
    <div className={styles.poster} aria-busy={!card && !failed}>
      {card ? <Image src={card.url} alt={`${first.exhibition.title}. ${second.exhibition.line} ${last.exhibition.question}`}
        width={1080} height={1350} unoptimized className="h-auto w-full" /> :
        <div className={styles.fallback}>
          <p className="text-xs tracking-widest">나의 작은 전시 · {exhibition.date}</p>
          <p className="font-serif text-2xl">{first.exhibition.title}</p>
          <div className="grid grid-cols-3 gap-1">
            {exhibition.works.map(work => <Image key={work.slug} src={work.image.src} alt={work.image.alt} width={152} height={230} className="aspect-[.67] w-full object-cover" />)}
          </div>
          <p className="text-sm leading-6">{second.exhibition.line}</p>
          <p className="font-serif text-lg">{last.exhibition.question}</p>
        </div>}
    </div>
    {failed ? <p role="alert" className="mt-3 text-sm">이미지를 만들지 못했어요. 위 카드를 화면 캡처로 간직해 주세요.</p> :
      card ? <CardImageActions kind="exhibition" image={card.file} /> :
        <p className="py-3 text-center text-sm" role="status">감상 카드를 만들고 있어요…</p>}
  </div>
}

export function PersonalExhibition({ gift = false, reply = false, invalid = false }: {
  gift?: boolean; reply?: boolean; invalid?: boolean
} = {}) {
  const roles = gift ? ['첫인상', '내가 아는 너', '선물할 풍경'] : ['제목', '감상', '질문']
  const [picks, setPicks] = useState<GalleryWork[]>([])
  const [exhibition, setExhibition] = useState<Exhibition | null>(null)
  const viewed = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!viewed.current) {
      viewed.current = true
      if (gift) trackPractice('gift_viewed', { entry: reply })
      else trackPractice('exhibition_viewed')
    }
  }, [gift, reply])

  function moveToHeading() {
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    })
  }

  function toggle(work: GalleryWork) {
    if (picks.includes(work)) {
      trackPractice(gift ? 'gift_remove_clicked' : 'exhibition_remove_clicked')
      setPicks(picks.filter(item => item !== work))
    } else if (picks.length < 3) {
      trackPractice(gift ? 'gift_pick_clicked' : 'exhibition_pick_clicked')
      setPicks([...picks, work])
    }
  }

  function swap(i: number) {
    trackPractice(gift ? 'gift_swap_clicked' : 'exhibition_swap_clicked')
    const updated = [...picks]
    updated.splice(i, 2, picks[i + 1], picks[i])
    setPicks(updated)
  }

  function open() {
    if (picks.length !== 3) return
    if (gift) trackPractice('gift_completed', { entry: reply })
    else trackPractice('exhibition_completed')
    setExhibition({ works: [picks[0], picks[1], picks[2]], date: getTodayKST() })
    moveToHeading()
  }

  return <div className={`${styles.room} min-h-dvh`}>
    <header className={styles.header}>
      <Link href="/" prefetch={false} onClick={() => trackPractice(gift ? 'gift_home_clicked' : 'exhibition_home_clicked')}><ArrowLeft size={16} /> 오늘의철학</Link>
      <Link href="/gallery/night" prefetch={false} onClick={() => trackPractice(gift ? 'gift_gallery_clicked' : 'exhibition_gallery_clicked')}>작품 감상하기 <ArrowRight size={15} /></Link>
    </header>
    <main data-private className="ph-mask ph-no-capture">
      {!exhibition ? <div className={styles.layout}>
        <div className={styles.intro}>
          {invalid && <p role="status" className="mb-4 text-sm">선물 링크가 올바르지 않아요. 새 링크를 받거나 직접 선물해 보세요.</p>}
          <p className={styles.label}>시선의 미술관　 /　 {gift ? reply ? '그림으로 답장하기' : '그림 선물' : '나의 작은 전시'}</p>
          <h1 ref={heading} tabIndex={-1}>{gift ? <>한 사람을 떠올리며<br />세 점을 골라보세요.</> : <>오늘 내 마음과 닮은<br />그림은 무엇인가요?</>}</h1>
          <p className={styles.body}>{gift ? '첫인상, 내가 아는 그 사람, 선물하고 싶은 풍경 순서예요. 보내기 전에 그림과 편지를 확인할 수 있어요.' : '마음이 가는 그림 세 점을 골라보세요. 고른 순서에 따라 나만의 제목과 감상, 질문이 완성돼요.'}</p>
        </div>
        <div className={styles.wall} role="group" aria-label="그림 세 점 선택">
          {gallery.map(work => {
            const position = picks.indexOf(work)
            return <button key={work.slug} aria-label={work.image.label} aria-pressed={position >= 0}
              disabled={picks.length === 3 && position < 0} onClick={() => toggle(work)}>
              <Image src={work.image.src} alt={work.image.alt} fill sizes="(max-width: 760px) 47vw, 315px"
                className="object-cover" style={{ objectPosition: `50% ${work.image.focus}%` }} />
              {position >= 0 && <span className={styles.number}>{position + 1}</span>}
            </button>
          })}
        </div>
        <section className={styles.order} aria-label="작품 순서">
          <div className="flex items-center justify-between gap-3 text-sm" role="status">
            <span>{picks.length === 3 ? '순서를 바꾸거나 다시 눌러 빼세요.' : gift ? `다음 그림 · ${roles[picks.length]}` : picks.length ? '다시 누르면 선택이 풀려요.' : '첫 번째 그림이 대표작이 돼요.'}</span>
            <span className="shrink-0 font-serif tabular-nums">{picks.length} / 3</span>
            <span className="sr-only">{picks.map((work, i) => `${roles[i]}: ${work.image.label}`).join(', ')}</span>
          </div>
          <div className={styles.sequence}>
            {roles.map((role, i) => <div key={role} className={styles.slot}>
              <div className={styles.mini}>
                {picks[i] ? <Image src={picks[i].image.src} alt={picks[i].image.label} fill sizes="(max-width: 760px) 47vw, 315px" className="object-cover"
                  style={{ objectPosition: `50% ${picks[i].image.focus}%` }} /> : <span>{i + 1}</span>}
              </div>
              <span className="text-xs">{role}</span>
              {i < 2 && <button disabled={!picks[i + 1]} aria-label={`${i + 1}번과 ${i + 2}번 순서 바꾸기`} onClick={() => swap(i)}>
                <ArrowLeftRight size={17} />
              </button>}
            </div>)}
          </div>
          <button disabled={picks.length !== 3} onClick={open} className={styles.primary}>{gift ? '선물 미리 보기' : '내 전시 열기'} <ArrowRight size={17} /></button>
        </section>
      </div> : gift ? <>
        <p className="mt-4 text-center text-sm" ref={heading} tabIndex={-1}>미리 보기 · 아직 전송되지 않았어요.</p>
        <GiftLetter works={exhibition.works} />
        <div className="mx-auto max-w-md pb-5">
          <p className="text-center text-xs">링크를 아는 누구나 이 전시를 볼 수 있어요.</p>
          <SocialLink kind="gift" path={giftPath(picks.map(work => work.slug))} text="너 생각하면서 그림 세 점을 골라봤어. 작은 전시를 열어봐!" reply={reply} />
          <button className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 text-sm" onClick={() => {
            trackPractice('gift_edit_clicked')
            setExhibition(null)
            moveToHeading()
          }}>그림과 순서 바꾸기 <ArrowLeftRight size={16} /></button>
        </div>
      </> : <div className={styles.finished}>
        <Poster exhibition={exhibition} />
        <div className={styles.summary}>
          <p className={styles.label}>나의 작은 전시　 /　 세 점의 기록</p>
          <h1 ref={heading} tabIndex={-1}>{exhibition.works[0].exhibition.title}</h1>
          <ol>
            {exhibition.works.map((work, i) => <li key={work.slug}>
              <span>{roles[i]}</span> {work.image.label}
            </li>)}
          </ol>
          <p className={styles.body}>내가 고른 순서로 엮은 한 편의 감상이에요. 선택은 계정에 저장되지 않으니 마음에 들면 카드로 간직하세요.</p>
          <button className={styles.primary} onClick={() => { trackPractice('exhibition_edit_clicked'); setExhibition(null); moveToHeading() }}>
            작품과 순서 바꾸기 <ArrowLeftRight size={17} />
          </button>
          <button className="mx-auto mt-2 flex min-h-11 items-center gap-2 text-sm" onClick={() => {
            trackPractice('exhibition_restart_clicked')
            setPicks([])
            setExhibition(null)
            moveToHeading()
          }}><RotateCcw size={14} /> 처음부터 고르기</button>
        </div>
      </div>}
    </main>
    <footer className={styles.footer}>
      <span>로그인 없이 즐기는 일곱 작품</span>
      <Link href="/profile" prefetch={false} onClick={() => trackPractice(gift ? 'gift_profile_clicked' : 'exhibition_profile_clicked')}>로그인과 내 기록 <ArrowRight size={14} /></Link>
    </footer>
  </div>
}
