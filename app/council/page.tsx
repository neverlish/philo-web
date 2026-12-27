import type { Metadata } from 'next'
import { CouncilRoom } from '@/components/practice/council-room'

const title = '철학자 회의실 — 한 가지 고민, 세 가지 관점'
const description = '퇴사부터 인간관계까지, 소크라테스와 에피쿠로스, 니체의 사상에 비춰 고민을 살펴보세요. 로그인 없이 예시부터 읽을 수 있어요.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/council' },
  openGraph: { title, description, url: '/council', images: ['/explorer/aristotle-scene-v1.webp'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/explorer/aristotle-scene-v1.webp'] },
}

export default function CouncilPage() {
  return <CouncilRoom />
}
