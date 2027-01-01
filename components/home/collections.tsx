import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { DILEMMAS, SPOTLIGHT } from '@/lib/dilemmas'
import { trackPractice } from '@/lib/posthog/practice-events'
import styles from './collections.module.css'

const posters = [
  { href: '/guess', image: 'academy-scene-v1', label: '친구 퀴즈', title: '너는 나를\n얼마나 잘 알아?', event: 'guess_entry_clicked' },
  { href: '/gallery/gift', image: 'turner-temeraire-pd', label: '그림 선물', title: '너를 생각하며\n고른 그림 세 점', event: 'gift_entry_clicked' },
  { href: '/practice/theseus', image: 'theseus-ship-pd', label: '친구와 비교', title: '모든 것이 바뀌어도\n같은 나일까?', event: 'dilemma_compare_clicked' },
  { href: '/gallery/mine', image: 'monet-sunrise-pd', label: '나의 작은 전시', title: '내 마음과 닮은\n그림은 뭘까?', event: 'exhibition_entry_clicked' },
  { href: '/gallery/night', image: 'vangogh-night-pd', label: '시선의 미술관', title: '어디에 먼저\n눈이 갔나요?', event: 'gallery_entry_clicked' },
  { href: '/council', image: 'council-cover', label: '철학자 회의실 · AI', title: '내 고민에 니체는\n뭐라고 할까?', event: 'council_entry_clicked' },
] as const

export function Collections() {
  return <section className={styles.collection} id="collection" aria-label="다른 이야기" tabIndex={-1}>
    {['친구에게 건네는 질문', '혼자 생각이 많은 밤'].map((title, i) => <div key={title}>
      <h2>{title}</h2>
      <div className={styles.row}>
        {posters.slice(i * 3, i * 3 + 3).map(item => <Link key={item.href} href={item.href} prefetch={false}
          className={styles.poster} onClick={() => trackPractice(item.event)}>
          <Image src={`/explorer/${item.image}.webp`} alt="" fill sizes="(max-width: 720px) 78vw, 385px" />
          <ArrowUpRight aria-hidden size={22} strokeWidth={1.5} />
          <span>{item.label}</span>
          <strong>{item.title}</strong>
        </Link>)}
      </div>
    </div>)}
    <h2>한 번에 한 질문</h2>
    <div className={styles.topics}>
      {[...SPOTLIGHT, ...DILEMMAS].map(scene => <Link key={scene.slug} href={`/question/${scene.slug}`} prefetch={false}
        onClick={() => trackPractice('home_question_clicked')}>
        {scene.theme}<ArrowUpRight aria-hidden size={15} />
      </Link>)}
    </div>
  </section>
}
