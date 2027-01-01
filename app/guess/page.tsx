import { FriendQuiz } from '@/components/home/friend-quiz'

const title = '너는 나를 얼마나 잘 알아?'
const description = '일곱 가지 딜레마에서 내가 고른 답을 맞혀 봐. 마지막에 네 예상과 내 선택을 나란히 보여줄게.'
const images = ['/explorer/academy-scene-v1.webp']

export const metadata = {
  title, description, alternates: { canonical: '/guess' },
  openGraph: { title, description, url: '/guess', images },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function Page() {
  return <FriendQuiz />
}
