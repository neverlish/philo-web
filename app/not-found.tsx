import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '페이지를 찾을 수 없어요', robots: { index: false, follow: false } }

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-xs tracking-widest text-muted">404</p>
      <h1 className="mt-4 font-serif text-2xl leading-relaxed text-foreground">찾는 페이지가 없어요</h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        주소가 바뀌었거나 사라진 페이지일 수 있어요.<br />
        처음부터 천천히 다시 걸어보세요.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-xl bg-foreground px-6 text-sm text-background transition-all active:scale-[0.98]">
          홈으로 가기
        </Link>
        <Link href="/explore" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">
          오늘의 질문 둘러보기
        </Link>
      </div>
    </main>
  )
}
