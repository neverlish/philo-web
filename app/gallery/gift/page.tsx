import { GiftGallery } from '@/components/explorer/gift-gallery'

const title = '너를 생각하며 고른 그림 세 점'
const description = '너의 첫인상, 내가 아는 너, 그리고 너에게 선물하고 싶은 풍경. 한 사람을 위한 작은 전시를 열어보세요.'
const images = ['/explorer/exhibition-cover.webp']

export const metadata = {
  title, description, alternates: { canonical: '/gallery/gift' },
  openGraph: { title, description, url: '/gallery/gift', images },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function Page() {
  return <GiftGallery />
}
