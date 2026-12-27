'use client'

import { ImageDown, Share2 } from 'lucide-react'
import { useState } from 'react'
import { trackPractice } from '@/lib/posthog/practice-events'

export function CardImageActions({ image, kind }: { image: File | null; kind: 'portrait' | 'exhibition' }) {
  const [status, setStatus] = useState('')
  const [sharing, setSharing] = useState(false)

  function download() {
    if (!image) return
    trackPractice(`${kind}_download_clicked`)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(image)
    link.download = image.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    setStatus('이미지 다운로드를 요청했어요.')
  }

  async function share() {
    if (!image || sharing) return
    trackPractice(`${kind}_share_clicked`)
    setSharing(true)
    setStatus('')
    try {
      await navigator.share({ files: [image] })
      trackPractice(`${kind}_share_completed`)
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      trackPractice(`${kind}_share_failed`)
      setStatus('이미지를 저장한 뒤 직접 공유해 주세요.')
    } finally {
      setSharing(false)
    }
  }

  return <>
    <div className="flex justify-center gap-6 border-b border-current/20 text-sm">
      <button className="flex min-h-11 items-center gap-2 disabled:opacity-50" disabled={!image} onClick={download}>
        <ImageDown size={16} /> {kind === 'portrait' ? '초상화 저장' : '감상 카드 저장'}
      </button>
      {image && typeof navigator.share === 'function' && navigator.canShare?.({ files: [image] }) &&
        <button disabled={sharing} className="flex min-h-11 items-center gap-2" onClick={share}><Share2 size={16} /> 이미지 공유</button>}
    </div>
    {status && <p role="status" className="mt-2 text-center text-xs">{status}</p>}
  </>
}
