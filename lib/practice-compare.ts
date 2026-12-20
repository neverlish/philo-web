// 친구와 답 비교를 위한 URL 인코딩.
// 선택지만 담고 자유 입력(생각 적기)은 절대 포함하지 않는다 —
// 서버 저장 없이 링크만으로 비교가 성립하며, 프라이버시 약속과도 일치한다.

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
    if (!/^[A-Za-z0-9_-]{1,4}$/.test(encoded)) return null
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(normalized + '='.repeat((4 - (normalized.length % 4)) % 4))
    if (binary.length !== 1) return null
    const byte = binary.charCodeAt(0)
    const thoughtBits = byte & 0b111
    const mask = (byte >> 3) & 0b1111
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
  return `${baseUrl}${path}?vs=${encodeTheseusAnswers(answers)}`
}
