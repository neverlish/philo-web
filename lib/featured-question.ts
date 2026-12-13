export type FeaturedQuestion = {
  episode: 'plato' | 'aristotle' | 'descartes' | 'promise' | 'theseus' | 'recurrence'
  path: string
  question: string
  hook: string
  image: string
  alt: string
  imageWidth: number
  imageHeight: number
  credit: string
}

// Curiosity-type entries that need no personal confession, rotating one per KST day.
export const FEATURED_QUESTIONS: readonly FeaturedQuestion[] = [
  {
    episode: 'plato',
    path: '/explore/plato',
    question: '보이는 것은, 전부일까?',
    hook: '그림자만 보아온 사람이 시선을 돌리는 다섯 장면',
    image: '/explorer/plato-scene-v2.webp',
    alt: '어두운 돌벽에 드리워진 그림자와 빛을 그린 상징 회화',
    imageWidth: 1536,
    imageHeight: 1024,
    credit: '질문을 여는 상상화 · AI 생성 그림',
  },
  {
    episode: 'aristotle',
    path: '/explore/aristotle',
    question: '같은 말도, 상황이 다르면 달라질까?',
    hook: '약속에 늦은 친구에게 건넬 한마디를 세 가지 사정으로 바꿔보는 체험',
    image: '/explorer/aristotle-scene-v2.webp',
    alt: '마주한 두 사람의 손과 작은 잔을 그린 회화',
    imageWidth: 1536,
    imageHeight: 1024,
    credit: '질문을 여는 상상화 · AI 생성 그림',
  },
  {
    episode: 'descartes',
    path: '/explore/descartes',
    question: '확실하다는 판단을, 잠시 멈출 수 있을까?',
    hook: '익숙한 방이 잠시 낯설어지는 시간',
    image: '/explorer/descartes-scene-v2.webp',
    alt: '흐린 창문과 물이 든 유리잔이 놓인 고요한 방을 그린 회화',
    imageWidth: 1536,
    imageHeight: 1024,
    credit: '질문을 여는 상상화 · AI 생성 그림',
  },
  {
    episode: 'promise',
    path: '/practice/promise',
    question: '아무도 보지 않아도, 약속을 지킬 이유가 있을까?',
    hook: '투명해지는 반지를 손에 넣는 생각 실험',
    image: '/explorer/plato-oil-v1.webp',
    alt: '어두운 벽에 드리워진 그림자와 빛을 그린 회화',
    imageWidth: 1536,
    imageHeight: 1024,
    credit: '질문을 여는 상상화 · AI 생성 그림',
  },
  {
    episode: 'theseus',
    path: '/practice/theseus',
    question: '모든 부분이 바뀌어도, 같은 배일까?',
    hook: '테세우스의 배에서 시작하는 이천 년 된 질문',
    image: '/explorer/theseus-ship-pd.webp',
    alt: '돛을 올린 고대 그리스 배가 바다를 항해하는 회화',
    imageWidth: 1296,
    imageHeight: 641,
    credit: '존 윌리엄 워터하우스(1891) · 공개 저작물',
  },
  {
    episode: 'recurrence',
    path: '/practice/recurrence',
    question: '이 삶이 영원히 반복된다면?',
    hook: '니체가 가장 무거운 무게라 부른 질문',
    image: '/explorer/friedrich-wanderer-pd.webp',
    alt: '안개 낀 산봉우리를 내려다보는 사람의 뒷모습을 그린 회화',
    imageWidth: 1280,
    imageHeight: 1639,
    credit: '카스파르 다비드 프리드리히(1818경) · 공개 저작물',
  },
] as const

// Deterministic daily rotation: everyone in the same KST day meets the same question.
export function getFeaturedQuestion(dateKST: string): FeaturedQuestion {
  const [year, month, day] = dateKST.split('-').map(Number)
  if (!year || !month || !day) return FEATURED_QUESTIONS[0]
  const epochDay = Math.floor(Date.UTC(year, month - 1, day) / 86400000)
  return FEATURED_QUESTIONS[((epochDay % FEATURED_QUESTIONS.length) + FEATURED_QUESTIONS.length) % FEATURED_QUESTIONS.length]
}
