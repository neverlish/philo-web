import type { Metadata } from 'next'
import { ThoughtsPage } from '@/components/thoughts/thoughts-page'

export const metadata: Metadata = {
  title: '생각의 흔적 — 이 브라우저에 남긴 한 줄들',
  description: '탐구 끝에서 직접 골라 남긴 한 줄을 다시 보는 곳. 이 브라우저에만 보관되는 기록입니다.',
  alternates: { canonical: '/thoughts' },
  robots: { index: false },
}

export default function Page() {
  return (
    <div className="min-h-dvh bg-[#f2f0e9]">
      <ThoughtsPage />
    </div>
  )
}
