'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="font-serif text-2xl leading-relaxed text-foreground">화면을 준비하지 못했어요</h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        일시적인 문제일 수 있어요.<br />
        다시 시도해보시고, 계속되면 잠시 후에 방문해주세요.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3">
        <button onClick={reset} className="inline-flex min-h-11 items-center rounded-xl bg-foreground px-6 text-sm text-background transition-all active:scale-[0.98]">
          다시 시도하기
        </button>
        <Link href="/" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">
          홈으로 가기
        </Link>
      </div>
    </main>
  )
}
