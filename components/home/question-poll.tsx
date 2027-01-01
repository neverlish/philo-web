'use client'

import { ChartNoAxesColumn, RefreshCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Choice } from '@/lib/dilemmas'
import { trackPractice } from '@/lib/posthog/practice-events'
import styles from './question-poll.module.css'

type Group = { count: number; changed: number | null }
type Tally = {
  total: number
  minimum: number
  groups: [Group, Group] | null
  accepted: boolean
}

// Different random receipt per question. Persist before POST so even a lost
// response can be retried safely, without storing the answers on this device.
function reserveReceipt(key: string) {
  const reserve = () => {
    const id = localStorage.getItem(key) ?? crypto.randomUUID()
    localStorage.setItem(key, id)
    return id
  }
  return navigator.locks ? navigator.locks.request(key, reserve) : Promise.resolve(reserve())
}

async function readTally(url: string, signal: AbortSignal, body?: string): Promise<Tally | null> {
  const response = await fetch(url, {
    credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal,
    ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }),
  })
  if (!body && response.status === 204) return null
  if (!response.ok) throw new Error('Poll unavailable')
  return response.json()
}

function Results({ tally, first }: { tally: Tally; first: Choice }) {
  const { total, minimum, groups } = tally
  if (!groups) return <p className={styles.wait}>
    {total === 0 ? `첫 응답을 기다려요. ${minimum}건부터 비율을 보여드려요.` : `${minimum - total}건 더 모이면 비율이 공개돼요.`}
  </p>

  const same = groups[first]
  const percent = Math.round(same.count * 100 / total)
  return <>
    <div className={styles.stat}>
      <span>나와 같은 첫 선택</span>
      <strong>{percent}%</strong>
    </div>
    <div className={styles.track} aria-hidden="true"><span style={{ width: `${percent}%` }} /></div>
    <p className={styles.detail}>
      {same.changed === null
        ? `같은 첫 선택 ${same.count}건 · ${minimum}건부터 마음이 바뀐 비율을 보여드려요.`
        : `같은 꼬리 질문에서 선택이 바뀐 비율은 ${Math.round(same.changed * 100 / same.count)}%예요. (${same.count}건 중 ${same.changed}건)`}
    </p>
  </>
}

export function QuestionPoll({ slug, first, second }: { slug: string; first: Choice; second: Choice }) {
  const url = `/api/question-poll/${slug}`
  const key = `question-poll:v1:${slug}`
  const [tally, setTally] = useState<Tally | null>()
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const request = useRef<AbortController | null>(null)
  const viewed = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    request.current = controller
    readTally(url, controller.signal).then(data => {
      if (controller.signal.aborted) return
      try { setSubmitted(localStorage.getItem(`${key}:done`) === '1') } catch { /* Reading is still available. */ }
      setTally(data)
      if (data && !viewed.current) {
        viewed.current = true
        trackPractice('question_poll_viewed')
      }
    }).catch(() => {
      if (!controller.signal.aborted) setError('집계를 불러오지 못했어요.')
    })
    return () => request.current?.abort()
  }, [key, url])

  async function update(vote: boolean) {
    if (busy || (vote && submitted)) return
    trackPractice(vote ? 'question_poll_join_clicked' : 'question_poll_refresh_clicked')
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError('')
    let storageReady = !vote
    try {
      const receipt = vote ? await reserveReceipt(key) : undefined
      storageReady = true
      if (controller.signal.aborted) return
      const data = await readTally(url, controller.signal, vote
        ? JSON.stringify({ first, changed: first !== second, receipt })
        : undefined)
      if (controller.signal.aborted) return
      setTally(data)
      if (vote && data) {
        setSubmitted(true)
        try { localStorage.setItem(`${key}:done`, '1') } catch { /* The receipt still prevents duplicates. */ }
        trackPractice(data.accepted ? 'question_poll_submitted' : 'question_poll_duplicate')
      }
    } catch {
      if (!controller.signal.aborted) {
        setError(!storageReady ? '브라우저 저장이 차단되어 참여할 수 없어요.' :
          vote ? '참여 여부를 확인하지 못했어요. 다시 눌러도 중복 집계되지 않아요.' : '집계를 불러오지 못했어요.')
        trackPractice('question_poll_failed')
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  if (tally === null) return null
  if (!tally && !error) return <aside className={styles.loading} role="status">다른 사람들의 선택을 불러오고 있어요…</aside>
  return <aside aria-label="다른 사람들의 선택" className={styles.poll}>
    <div className={styles.head}>
      <ChartNoAxesColumn size={17} aria-hidden /> 다른 사람들의 선택
      <button disabled={busy} onClick={() => update(false)} aria-label="집계 새로고침">
        {tally && `총 ${tally.total}건`} <RefreshCw size={14} />
      </button>
    </div>
    <div role="status" aria-busy={busy}>
      {tally && <Results tally={tally} first={first} />}
      {submitted && <p className={styles.detail}>이 브라우저에서 처음 보낸 응답이 포함됐어요.</p>}
      {error && <p className={styles.detail}>{error}</p>}
    </div>
    {tally && !submitted && <>
      <button aria-describedby="poll-note" className={styles.vote} disabled={busy} onClick={() => update(true)}>내 선택도 익명 집계에 더하기</button>
      <p id="poll-note" className={styles.note}>첫 선택과 변경 여부를 보내요. 중복 방지를 위해 질문별 무작위 번호를 사용해요.</p>
    </>}
  </aside>
}
