import Image from 'next/image'
import type { GalleryWork } from '@/lib/gallery'
import styles from './personal-exhibition.module.css'

const words: Record<string, [string, string, string]> = {
  night: ['눈길이 자꾸 돌아가는 밤하늘 같았어.', '조용히 듣다가도 문득 반짝이는 이야기를 꺼내는 너.', '잠이 오지 않는 날, 함께 올려다볼 별이 가득한 밤을 보낼게.'],
  sunrise: ['처음 본 날에도 아침 햇살처럼 낯설지 않았어.', '앞이 흐릿할 때도 작은 시작을 찾아내는 너.', '오늘 못다 한 일은 잠시 잊어도 좋은, 느긋한 아침을 보낼게.'],
  wanderer: ['무슨 생각을 할까, 한 번 더 궁금해지는 사람이었어.', '남들이 먼저 가도 너만의 속도로 걸을 줄 아는 너.', '지금껏 걸어온 길이 한눈에 보이는 높은 자리를 선물할게.'],
  kiss: ['네 곁의 공기까지 따뜻해지는 것 같았어.', '말보다 작은 몸짓으로 마음을 전하는 너.', '아무 말 없이도 안심할 수 있는 포옹 같은 순간을 보낼게.'],
  hay: ['오래 알고 지낸 동네처럼 금방 편해졌어.', '평범한 하루에서도 재미있는 장면을 발견하는 너.', '시계 대신 물소리를 들으며 쉬어 가는 오후를 선물할게.'],
  ship: ['너와 있으면 모험이 시작될 것 같았어.', '정신없이 바쁜 날에도 곁에 있는 사람을 돌아보는 너.', '어떤 파도 앞에서도 함께 노를 저을 사람들이 있는 배를 보낼게.'],
  temeraire: ['헤어진 뒤에도 빛깔이 오래 남는 노을 같았어.', '지나간 시간을 소중하게 기억해 주는 너.', '애쓴 하루를 천천히 배웅할 수 있는 저녁을 보낼게.'],
}

const captions = ['너의 첫인상', '내가 아는 너', '너에게 선물하고 싶은 풍경']

export function GiftLetter({ works }: { works: GalleryWork[] }) {
  return <article className={styles.letter}>
    <p className={styles.label}>한 사람을 위한 전시　 /　 세 점의 편지</p>
    <h1>너를 생각하며 고른 그림들</h1>
    <div className={styles.triptych}>
      {works.map((work, i) => <figure key={work.slug}>
        <div className="relative aspect-[1.9] overflow-hidden bg-[#e7e1d4] md:aspect-[1.15]">
          <Image src={work.image.src} fill preload={i === 0} alt={work.image.alt} sizes="(max-width: 760px) 92vw, 350px"
            className="object-cover" style={{ objectPosition: `50% ${work.image.focus}%` }} />
        </div>
        <figcaption>
          <p className="mt-1 text-right text-[11px] text-muted">{work.image.label}</p>
          <h2 className="mt-3 text-xs tracking-wider text-[#904827]">0{i + 1}　{captions[i]}</h2>
          <p className="mt-2 font-serif text-lg leading-8">{words[work.slug][i]}</p>
        </figcaption>
      </figure>)}
    </div>
    <p className="mt-6 text-center text-xs leading-5 text-muted">보낸 사람이 고른 세 작품에 오늘의철학이 문장을 붙였어요.</p>
  </article>
}
