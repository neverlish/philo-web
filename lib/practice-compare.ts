// 친구와 답 비교를 위한 URL 인코딩.
// 선택지만 담고 자유 입력(생각 적기)은 절대 포함하지 않는다 —
// 새 링크는 HTTP 요청에 포함되지 않는 fragment를 사용한다. 암호화는 아니다.

export const COMPARE_CRITERION_KEYS = ['material', 'form', 'continuity', 'name'] as const

export type TheseusAnswers = {
  firstThought: number | null
  criteria: string[]
}

// 1바이트: 하위 3비트 = firstThought+1 (0이면 미선택), 그 위 4비트 = 기준 마스크
export function encodeTheseusAnswers(answers: TheseusAnswers): string {
  const thoughtBits = answers.firstThought !== null && answers.firstThought >= 0 && answers.firstThought <= 3
    ? answers.firstThought + 1
    : 0
  let mask = 0
  COMPARE_CRITERION_KEYS.forEach((key, index) => {
    if (answers.criteria.includes(key)) mask |= 1 << index
  })
  const byte = (thoughtBits & 0b111) | ((mask & 0b1111) << 3)
  return btoa(String.fromCharCode(byte)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeTheseusAnswers(encoded: string): TheseusAnswers | null {
  try {
    if (!/^[A-Za-z0-9_-][AQgw]$/.test(encoded)) return null
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(normalized + '==')
    const byte = binary.charCodeAt(0)
    const thoughtBits = byte & 0b111
    const mask = (byte >> 3) & 0b1111
    if (byte > 127 || thoughtBits > 4 || !mask) return null
    const criteria = COMPARE_CRITERION_KEYS.filter((_, index) => mask & (1 << index))
    return {
      firstThought: thoughtBits > 0 ? thoughtBits - 1 : null,
      criteria,
    }
  } catch {
    return null
  }
}

export function buildCompareUrl(baseUrl: string, path: string, answers: TheseusAnswers): string {
  return `${baseUrl}${path}#vs=${encodeTheseusAnswers(answers)}`
}

// Run before pageview capture. Keep the invitation on this history entry,
// not in the URL, localStorage, or the next visit to a plain episode link.
export function prepareCompareEntry() {
  const url = new URL(window.location.href)
  if (url.pathname !== '/practice/theseus') return
  const fromHash = url.hash.startsWith('#vs=')
  if (!fromHash && !url.searchParams.has('vs')) return
  const code = fromHash ? url.hash.slice(4) : url.searchParams.get('vs')
  if (fromHash) url.hash = ''
  url.searchParams.delete('vs')
  const invite = code && decodeTheseusAnswers(code) ? code : null
  window.history.replaceState({ ...window.history.state, theseusInvite: invite }, '', url)
}
