import type { WisdomTopic } from '@/lib/wisdom-topics'

export interface SearchablePhilosopher {
  id: string
  name: string
  nameEn: string
  era: string
  region: string
  years: string | null
  keywords: string[] | null
  coreIdea: string
}

export interface SearchableQuote {
  id: string
  philosopherId: string
  philosopherName: string
  philosopherNameEn: string
  text: string
  meaning: string
  application: string
  category: string | null
  book: string | null
  concerns: string[] | null
}

export interface SearchableEpisode {
  id: string
  path: string
  label: string
  question: string
  kind: 'explore' | 'practice'
  keywords: string[]
}

// The interactive episodes are the core experience, so they are part of search.
// Keywords are curated per episode rather than derived from page copy.
export const EPISODE_SEARCH_INDEX: SearchableEpisode[] = [
  { id: 'plato', path: '/explore/plato', label: '플라톤의 동굴', question: '보이는 것은, 전부일까?', kind: 'explore', keywords: ['동굴', '그림자', '플라톤', '국가', '시선', '빛', '보이는 것'] },
  { id: 'aristotle', path: '/explore/aristotle', label: '아리스토텔레스의 중용', question: '같은 말도, 상황이 다르면 달라질까?', kind: 'explore', keywords: ['중용', '아리스토텔레스', '상황', '판단', '친구', '니코마코스 윤리학'] },
  { id: 'descartes', path: '/explore/descartes', label: '데카르트의 방', question: '확실하다는 판단을, 잠시 멈출 수 있을까?', kind: 'explore', keywords: ['데카르트', '의심', '확신', '성찰', '방법적 회의'] },
  { id: 'compare', path: '/explore/compare', label: '플라톤과 데카르트 비교', question: '두 의심은, 어디가 달랐을까?', kind: 'explore', keywords: ['비교', '플라톤', '데카르트', '의심', '동굴'] },
  { id: 'friendship', path: '/practice/friendship', label: '친구에게 화가 난 날', question: '사정을 이해하는 것과 내 불편을 말하는 것은 함께 가능할까?', kind: 'practice', keywords: ['친구', '화', '서운', '연락', '약속', '인간관계'] },
  { id: 'control', path: '/practice/control', label: '통제할 수 있는 것 나누기', question: '무엇이 내 선택이고, 무엇이 아닐까?', kind: 'practice', keywords: ['통제', '선택', '불안', '에픽테토스', '스토아'] },
  { id: 'promise', path: '/practice/promise', label: '아무도 보지 않는다면', question: '아무도 보지 않아도, 약속을 지킬 이유가 있을까?', kind: 'practice', keywords: ['약속', '반지', '기게스', '정의', '플라톤', '국가', '보지 않는'] },
  { id: 'theseus', path: '/practice/theseus', label: '모든 판자가 바뀐 배는', question: '모든 부분이 바뀌어도, 같은 것일까?', kind: 'practice', keywords: ['테세우스', '배', '판자', '정체성', '홉스', '플루타르코스', '같은 것', '바뀌'] },
  { id: 'recurrence', path: '/practice/recurrence', label: '이 삶이 영원히 반복된다면', question: '이 삶이 영원히 반복된다면, 다시 살겠다고 말할 수 있을까?', kind: 'practice', keywords: ['니체', '영원회귀', '반복', '삶', '후회', '운명', '악마'] },
]

export interface ContentSearchResults {
  philosophers: SearchablePhilosopher[]
  topics: WisdomTopic[]
  quotes: SearchableQuote[]
  episodes: SearchableEpisode[]
}

function normalize(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('ko-KR')
    .replace(/\s+/g, ' ')
    .trim()
}

function matchScore(query: string, primary: string[], secondary: string[]) {
  const normalizedPrimary = primary.map(normalize)
  const normalizedSecondary = secondary.map(normalize)
  const haystack = [...normalizedPrimary, ...normalizedSecondary].join(' ')
  const tokens = query.split(' ').filter(Boolean)

  if (!tokens.every((token) => haystack.includes(token))) return 0
  if (normalizedPrimary.some((value) => value === query)) return 100
  if (normalizedPrimary.some((value) => value.startsWith(query))) return 80
  if (normalizedPrimary.some((value) => value.includes(query))) return 65
  if (normalizedSecondary.some((value) => value === query)) return 55
  if (normalizedSecondary.some((value) => value.includes(query))) return 40
  return 20
}

export function searchContent(
  rawQuery: string,
  philosophers: SearchablePhilosopher[],
  topics: WisdomTopic[],
  quotes: SearchableQuote[] = [],
): ContentSearchResults {
  const query = normalize(rawQuery)
  if (!query) return { philosophers: [], topics: [], quotes: [], episodes: [] }

  const rankedPhilosophers = philosophers
    .map((philosopher) => ({
      item: philosopher,
      score: matchScore(
        query,
        [philosopher.name, philosopher.nameEn],
        [
          philosopher.era,
          philosopher.region,
          philosopher.years ?? '',
          philosopher.coreIdea,
          ...(philosopher.keywords ?? []),
        ],
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name, 'ko'))
    .map(({ item }) => item)

  const rankedTopics = topics
    .map((topic) => ({
      item: topic,
      score: matchScore(
        query,
        [topic.shortTitle, topic.title, topic.eyebrow],
        [
          topic.description,
          topic.lead,
          ...topic.sections.flatMap((section) => [section.title, ...section.paragraphs]),
          ...topic.practices.flatMap((practice) => [practice.title, practice.description]),
          ...topic.philosophers.flatMap((philosopher) => [philosopher.name, philosopher.idea]),
        ],
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, 'ko'))
    .map(({ item }) => item)

  const rankedQuotes = quotes
    .map((quote) => ({
      item: quote,
      score: matchScore(
        query,
        [quote.text, quote.philosopherName, quote.philosopherNameEn],
        [
          quote.meaning,
          quote.application,
          quote.category ?? '',
          quote.book ?? '',
          ...(quote.concerns ?? []),
        ],
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.item.text.localeCompare(b.item.text, 'ko'))
    .map(({ item }) => item)

  const rankedEpisodes = EPISODE_SEARCH_INDEX
    .map((episode) => ({
      item: episode,
      score: matchScore(query, [episode.label, episode.question], episode.keywords),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label, 'ko'))
    .map(({ item }) => item)

  return { philosophers: rankedPhilosophers, topics: rankedTopics, quotes: rankedQuotes, episodes: rankedEpisodes }
}
