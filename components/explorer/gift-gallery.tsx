'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useSocialInvite } from '@/components/share/social-link'
import { gallery } from '@/lib/gallery'
import { trackPractice } from '@/lib/posthog/practice-events'
import { readGift } from '@/lib/social-invite'
import { GiftLetter } from './gift-letter'
import { PersonalExhibition } from './personal-exhibition'
import styles from './personal-exhibition.module.css'

export function GiftGallery() {
  const code = useSocialInvite('gift')
  if (code === undefined) return <main className={`${styles.room} min-h-dvh pt-12 text-center font-serif`}>너를 생각하며 고른 그림 세 점</main>
  return <GiftRun key={code} code={code} />
}

function GiftRun({ code }: { code: string | null }) {
  const [reply, setReply] = useState(false)
  const viewed = useRef(false)
  const works = code ? readGift(code)?.map(slug => gallery.find(item => item.slug === slug)) : null
  const valid = !!works && works.every(item => item !== undefined)

  useEffect(() => {
    if (!code || viewed.current) return
    viewed.current = true
    trackPractice(valid ? 'gift_invite_viewed' : 'gift_invalid_viewed')
  }, [code, valid])

  if (reply || !valid) return <PersonalExhibition gift reply={reply} invalid={!!code && !valid} />
  return <div className={`${styles.room} min-h-dvh`}>
    <header className={styles.header}>
      <Link href="/" onClick={() => trackPractice('gift_home_clicked')}><ArrowLeft size={16} /> 오늘의철학</Link>
      <span className="font-serif">한 사람을 위한 전시</span>
    </header>
    <main className="ph-no-capture ph-mask" data-private>
      <GiftLetter works={works} />
      <div className="mx-auto max-w-md pb-6">
        <button className={styles.primary} onClick={() => {
          trackPractice('gift_reply_clicked')
          setReply(true)
          window.scrollTo({ top: 0 })
        }}>나도 그림으로 답장하기 <ArrowRight size={18} /></button>
        <p className="mt-2 text-center text-xs leading-5">답장도 직접 링크를 보내야 전달돼요.</p>
      </div>
    </main>
  </div>
}
