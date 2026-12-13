import type { PhilosopherKey } from './data'

export type TypeEpisodeLink = {
  path: string
  question: string
  // Where the fit between this type and the episode is direct enough to name it.
  // Types without a genuine connection fall back to the exploration hub instead
  // of forcing an arbitrary mapping.
  personal: boolean
}

// Curated connections, one per philosopher type where the theme genuinely overlaps.
// socrates→plato: the teacher's questioning inside the cave of appearances.
// epictetus→control: the very distinction the practice exercises.
// kant→promise: what binding means when no one watches — unconditional principle.
// nietzsche→recurrence: his own heaviest thought, the eternal test of affirmation.
// confucius→friendship: relational judgment inside ordinary life.
const TYPE_EPISODE_MAP: Partial<Record<PhilosopherKey, TypeEpisodeLink>> = {
  socrates: { path: '/explore/plato', question: '보이는 것은, 전부일까?', personal: true },
  epictetus: { path: '/practice/control', question: '무엇이 내 선택이고, 무엇이 아닐까?', personal: true },
  kant: { path: '/practice/promise', question: '아무도 보지 않아도, 약속을 지킬 이유가 있을까?', personal: true },
  nietzsche: { path: '/practice/recurrence', question: '이 삶이 영원히 반복된다면, 다시 살겠다고 말할 수 있을까?', personal: true },
  confucius: { path: '/practice/friendship', question: '사정을 이해하는 것과 내 불편을 말하는 것은 함께 가능할까?', personal: true },
}

const FALLBACK: TypeEpisodeLink = { path: '/explore', question: '고백 없이 시작하는 질문들', personal: false }

export function episodeForType(key: PhilosopherKey): TypeEpisodeLink {
  return TYPE_EPISODE_MAP[key] ?? FALLBACK
}
