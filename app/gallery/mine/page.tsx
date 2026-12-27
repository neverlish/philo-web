import type { Metadata } from 'next'
import { PersonalExhibition } from '@/components/explorer/personal-exhibition'

const title = '오늘 내 마음과 닮은 그림 찾기'
const description = '일곱 작품 중 마음이 가는 세 점을 골라 나만의 작은 전시를 열고 한 장의 감상 카드로 간직해 보세요.'
const images = ['/explorer/exhibition-cover.webp']

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: '/gallery/mine' },
  openGraph: { title, description, url: '/gallery/mine', images },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function MyGalleryPage() {
  return <PersonalExhibition />
}
