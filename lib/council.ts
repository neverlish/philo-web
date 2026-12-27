export const COUNCIL = [
  { id: 'socrates', name: '소크라테스', lens: '전제 살피기' },
  { id: 'epicurus', name: '에피쿠로스', lens: '마음의 평온' },
  { id: 'nietzsche', name: '니체', lens: '나의 가치' },
] as const

export type Speaker = typeof COUNCIL[number]
export type Council = Record<Speaker['id'], { view: string; question: string }> & { tension: string }

export function isCouncil(value: unknown): value is Council {
  if (!value || typeof value !== 'object') return false
  const data = value as Record<string, unknown>
  const valid = (v: unknown) => typeof v === 'string' && !!v.trim() && v.length <= 500
  return valid(data.tension) && COUNCIL.every(({ id }) => {
    const point = data[id]
    return point && typeof point === 'object' &&
      'view' in point && valid(point.view) && 'question' in point && valid(point.question)
  })
}
