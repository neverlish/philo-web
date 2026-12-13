import type { DiscoveryKind } from './discoveries'
import { WISDOM_TOPICS } from './wisdom-topics'

export type DiscoveryPrompt = {
  question: string
  suggestions: { kind: DiscoveryKind; text: string }[]
  // Optional bridge into applying the question to one's own life.
  // Deliberately absent where no genuine application path exists:
  // not every philosophical experience should end in practice.
  application?: { path: string; label: string }
}

// Human-curated closing lines, one per explorable question. These are editorial
// drafts the user confirms or replaces, never generated text or scoring.
export const DISCOVERY_PROMPTS: Record<string, DiscoveryPrompt> = {
  plato: {
    question: '보이는 것은, 전부일까?',
    suggestions: [
      { kind: 'distinction', text: '익숙하게 보는 것과 실제로 아는 것은 다를 수 있다' },
      { kind: 'question', text: '나는 지금 어떤 그림자를 전부라고 믿고 있을까?' },
      { kind: 'reason', text: '시선을 돌리는 일이 불편한 이유를 조금 알 것 같다' },
    ],
  },
  aristotle: {
    application: { path: '/practice/friendship', label: '친구에게 화가 난 날 연습' },
    question: '같은 말도, 상황이 다르면 달라질까?',
    suggestions: [
      { kind: 'distinction', text: '사정을 이해하는 것과 내 불편을 말하는 것은 함께 가능하다' },
      { kind: 'reason', text: '누구에게·언제·무엇 때문에인지가 판단을 바꾼다' },
      { kind: 'question', text: '반복된다면 어디까지 이해해야 할까?' },
    ],
  },
  descartes: {
    question: '확실하다는 판단을, 잠시 멈출 수 있을까?',
    suggestions: [
      { kind: 'distinction', text: '의심해보는 것과 사라졌다고 단정하는 것은 다르다' },
      { kind: 'reason', text: '확실하다는 느낌과 근거 있는 확신은 다르다' },
      { kind: 'question', text: '무엇까지 의심해봐야 안다고 말할 수 있을까?' },
    ],
  },
  compare: {
    question: '두 의심은, 어디가 달랐을까?',
    suggestions: [
      { kind: 'distinction', text: '같은 의심이라도 어디에서 출발하는지가 다르다' },
      { kind: 'question', text: '내 의심은 동굴에 가까울까, 데카르트의 방에 가까울까?' },
      { kind: 'reason', text: '무엇을 의심하는가보다 왜 의심하는가가 먼저였다' },
    ],
  },
  friendship: {
    question: '사정을 이해하는 것과 내 불편을 말하는 것은 함께 가능할까?',
    suggestions: [
      { kind: 'distinction', text: '일어난 사실과 내가 붙인 해석은 다르다' },
      { kind: 'reason', text: '존중받고 있는지가 내 판단의 기준이었다' },
      { kind: 'question', text: '이해와 경계를 함께 말하려면 어떻게 해야 할까?' },
    ],
  },
  promise: {
    question: '아무도 보지 않아도, 약속을 지킬 이유가 있을까?',
    suggestions: [
      { kind: 'distinction', text: '남의 눈 때문에 지키는 것과 나의 기준으로 지키는 것은 다르다' },
      { kind: 'reason', text: '보이지 않을 때의 선택이 내 진짜 기준을 보여준다' },
      { kind: 'question', text: '아무도 모를 때에도 지키고 싶은 약속은 무엇일까?' },
    ],
  },
  theseus: {
    question: '모든 부분이 바뀌어도, 같은 것일까?',
    suggestions: [
      { kind: 'distinction', text: '재료가 같은 것과 역사가 이어지는 것은 다르다' },
      { kind: 'reason', text: '무엇을 기준으로 삼느냐에 따라 답이 달라진다' },
      { kind: 'question', text: '나를 나로 만드는 기준은 어디에 있을까?' },
    ],
  },
  recurrence: {
    question: '이 삶이 영원히 반복된다면, 다시 살겠다고 말할 수 있을까?',
    suggestions: [
      { kind: 'distinction', text: '고통을 없애는 것과 삶을 통째로 긍정하는 것은 다르다' },
      { kind: 'reason', text: '반복해도 되는 하루인지가 오늘을 고르는 잣대가 된다' },
      { kind: 'question', text: '오늘이 영원히 반복된다면, 무엇을 바꾸고 싶을까?' },
    ],
  },
  control: {
    question: '무엇이 내 선택이고, 무엇이 아닐까?',
    suggestions: [
      { kind: 'distinction', text: '결과와 행동은 다른 칸에 있다' },
      { kind: 'reason', text: '불안의 크기와 내가 할 수 있는 일의 크기는 다르다' },
      { kind: 'question', text: '오늘 정한 한 걸음은 정말 내가 선택할 수 있는 일인가?' },
    ],
  },
}

// Always-available legitimate endings. Not knowing and deferring are valid results.
export const DISCOVERY_FALLBACKS: { kind: DiscoveryKind; text: string }[] = [
  { kind: 'unchanged', text: '생각은 그대로지만, 이유는 더 분명해졌다' },
  { kind: 'pause', text: '아직 잘 모르겠다. 판단을 미뤄둔다' },
]

// Where each explorable question lives, for returning to it later.
// The scene artwork travels with the question as a visual memory anchor.
export const EPISODE_LINKS: Record<string, { path: string; label: string; image: string; imageAlt: string }> = {
  plato: { path: '/explore/plato', label: '플라톤의 동굴', image: '/explorer/plato-scene-v2.webp', imageAlt: '어두운 돌벽에 드리워진 그림자와 빛을 그린 상징 회화' },
  aristotle: { path: '/explore/aristotle', label: '아리스토텔레스의 중용', image: '/explorer/aristotle-scene-v2.webp', imageAlt: '마주한 두 사람의 손과 작은 잔을 그린 회화' },
  descartes: { path: '/explore/descartes', label: '데카르트의 방', image: '/explorer/descartes-scene-v2.webp', imageAlt: '흐린 창문과 물이 든 유리잔이 놓인 고요한 방을 그린 회화' },
  compare: { path: '/explore/compare', label: '플라톤과 데카르트 비교', image: '/explorer/academy-scene-v2.webp', imageAlt: '오래된 학문의 공간을 상상해 그린 회화' },
  friendship: { path: '/practice/friendship', label: '친구에게 화가 난 날', image: '/explorer/aristotle-scene-v2.webp', imageAlt: '마주한 두 사람의 손과 작은 잔을 그린 회화' },
  control: { path: '/practice/control', label: '통제할 수 있는 것 나누기', image: '/explorer/descartes-scene-v2.webp', imageAlt: '흐린 창문과 물이 든 유리잔이 놓인 고요한 방을 그린 회화' },
  promise: { path: '/practice/promise', label: '아무도 보지 않는다면', image: '/explorer/plato-oil-v1.webp', imageAlt: '어두운 공간에 드리워진 그림자와 빛을 그린 회화' },
  theseus: { path: '/practice/theseus', label: '모든 판자가 바뀐 배는', image: '/explorer/theseus-ship-pd.webp', imageAlt: '돛을 올린 고대 그리스 배가 바다를 항해하는 회화' },
  recurrence: { path: '/practice/recurrence', label: '이 삶이 영원히 반복된다면', image: '/explorer/friedrich-wanderer-pd.webp', imageAlt: '안개 낀 산봉우리를 내려다보는 사람의 뒷모습을 그린 회화' },
}

export type EpisodeLink = { path: string; label: string; image?: string; imageAlt?: string; accent?: string; symbol?: string }

// Resolves where a saved line can be revisited. Exploration episodes carry their
// scene artwork; wisdom guides carry their accent color and symbol instead.
export function getEpisodeLink(episode: string): EpisodeLink | undefined {
  const direct = EPISODE_LINKS[episode]
  if (direct) return direct
  const topic = WISDOM_TOPICS[episode]
  if (topic) return { path: `/wisdom/${topic.slug}`, label: topic.shortTitle, accent: topic.accent, symbol: topic.symbol }
  return undefined
}
