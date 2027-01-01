'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Copy, Eye, EyeOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { gallery, galleryPath } from '@/lib/gallery'
import { trackPractice } from '@/lib/posthog/practice-events'
import styles from './gallery.module.css'

const number = (value: number) => String(value).padStart(2, '0')

// Keep the selected point centered in the loupe unless that would expose an edge.
function offset(point: number, size: number) {
  return `${Math.max(100 - size, Math.min(0, 50 - point * size / 100))}%`
}

export function Gallery({ index }: { index: number }) {
  const work = gallery[index]
  const next = gallery[(index + 1) % gallery.length]
  const [selection, setSelection] = useState<number | null>(null)
  const [hidden, setHidden] = useState(false)
  const [copy, setCopy] = useState<'idle' | 'pending' | 'copied' | 'manual'>('idle')
  const [url, setUrl] = useState('')
  const viewed = useRef(false)
  const question = useRef<HTMLHeadingElement>(null)
  const detail = selection === null ? null : work.details[selection]
  const cropHeight = 300 * work.height / work.width

  useEffect(() => {
    if (!viewed.current) trackPractice('gallery_viewed')
    viewed.current = true
  }, [])

  useEffect(() => {
    if (question.current && question.current.getBoundingClientRect().bottom + 24 > window.innerHeight) {
      question.current.scrollIntoView({ block: 'end' })
    }
  }, [selection])

  function choose(i: number) {
    trackPractice('gallery_detail_clicked')
    setSelection(i)
  }

  async function share() {
    const link = new URL(galleryPath(work), window.location.origin).href
    trackPractice('gallery_link_clicked')
    setCopy('pending')
    try {
      await navigator.clipboard.writeText(link)
      setCopy('copied')
      trackPractice('gallery_link_copied')
    } catch {
      setUrl(link)
      setCopy('manual')
      trackPractice('gallery_copy_failed')
    }
  }

  return <div className={`${styles.room} min-h-dvh`}>
    <header className={styles.header}>
      <Link href="/" prefetch={false} onClick={() => trackPractice('gallery_home_clicked')}>
        <ArrowLeft size={16} /> 오늘의철학
      </Link>
      <span className="font-serif tracking-widest">시선의 미술관</span>
      <span className="font-serif tabular-nums">{number(index + 1)} / {number(gallery.length)}</span>
    </header>
    <main className="ph-no-capture ph-mask" data-private>
      <div className={styles.exhibit}>
        <figure>
          <div className={styles.painting} style={{ maxWidth: `${Math.min(78 * work.width / work.height, 140)}dvh` }}>
            <Image src={work.image.src} alt={work.image.alt} width={work.width} height={work.height}
              className="block h-auto w-full" sizes="(max-width: 760px) 94vw, (max-width: 1200px) 55vw, 650px" preload />
            {!hidden && work.details.map((part, i) => (
              <button key={part.name} aria-label={`그림 속 ${part.name}`} aria-pressed={selection === i}
                className={styles.pin} style={{ left: `${part.x}%`, top: `${part.y}%` }} onClick={() => choose(i)}>
                <span>{i + 1}</span>
              </button>
            ))}
          </div>
          <figcaption className={styles.caption}>
            <span>{work.image.label} · {work.year}</span>
            <button aria-pressed={hidden} onClick={() => {
              trackPractice('gallery_markers_clicked')
              setHidden(!hidden)
            }}>
              {hidden ? <Eye size={15} /> : <EyeOff size={15} />} {hidden ? '표시 보기' : '그림만 보기'}
            </button>
          </figcaption>
        </figure>
        <section className={styles.card} aria-labelledby="gallery-question">
          <h1 id="gallery-question" className="font-serif">어디에 먼저 눈이 갔나요?</h1>
          <div className={styles.choices}>
            {work.details.map((part, i) => (
              <button key={part.name} aria-pressed={selection === i} onClick={() => choose(i)}>
                <span aria-hidden="true">{i + 1}</span> {part.name}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            {detail ? <div key={detail.name} className={styles.note}>
              <div className="flex items-center gap-4">
                <div className={styles.detail} aria-hidden="true">
                  <Image src={work.image.src} width={work.width} height={work.height} alt=""
                    sizes="(max-width: 760px) 94vw, (max-width: 1200px) 55vw, 650px"
                    style={{ left: offset(detail.x, 300), top: offset(detail.y, cropHeight) }} />
                </div>
                <p>{detail.observation}</p>
              </div>
              <h2 ref={question} className="scroll-mb-6 font-serif">{detail.question}</h2>
            </div> : <p className={styles.hint}>마음이 머문 곳을 골라보세요. 같은 그림에서도 서로 다른 질문을 만날 수 있어요.</p>}
          </div>
          <div className={styles.actions}>
            <button onClick={share} disabled={copy === 'pending'}><Copy size={15} /> 그림 링크 복사</button>
            <Link href={galleryPath(next)} prefetch={false} onClick={() => trackPractice('gallery_next_clicked')}>
              {index === gallery.length - 1 ? '첫 그림' : '다음 그림'} <ArrowRight size={17} />
            </Link>
          </div>
          <div className={styles.status} role="status">
            {copy === 'copied' && '그림 링크를 복사했어요. 내가 고른 곳은 담기지 않아요.'}
            {copy === 'manual' && <label>그림 링크를 직접 복사해 주세요.
              <input readOnly value={url} onFocus={event => event.target.select()} className="mt-2 block w-full border border-current bg-transparent p-2 text-base" />
            </label>}
          </div>
        </section>
      </div>
      <nav className={styles.rail} aria-label="일곱 작품 둘러보기">
        {gallery.map((item, i) => (
          <Link key={item.slug} href={galleryPath(item)} prefetch={false} aria-label={item.image.label}
            aria-current={index === i ? 'page' : undefined} onClick={() => trackPractice('gallery_work_clicked')}>
            <Image src={item.image.src} alt="" fill sizes="(max-width: 760px) 14vw, 150px" className="object-cover"
              style={{ objectPosition: `50% ${item.image.focus}%` }} />
          </Link>
        ))}
      </nav>
      <Link href="/gallery/mine" prefetch={false} className="mt-4 w-full border-y border-[#f4e5c635] py-4 text-center font-serif text-[#ebc887]"
        onClick={() => trackPractice('exhibition_entry_clicked')}>
        세 점을 골라 나만의 전시 열기 <ArrowRight size={16} />
      </Link>
      <Link href="/gallery/gift" prefetch={false} className="w-full border-b border-[#f4e5c635] py-4 font-serif"
        onClick={() => trackPractice('gift_entry_clicked')}>한 사람에게 그림 선물하기 <ArrowRight size={16} /></Link>
      <footer className={styles.footer}>
        <span>작품에서 출발해 오늘의철학이 만든 질문입니다.</span>
        <Link href="/profile" prefetch={false} onClick={() => trackPractice('gallery_profile_clicked')}>로그인과 내 기록 <ArrowRight size={13} /></Link>
      </footer>
    </main>
  </div>
}
