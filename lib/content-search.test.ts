import { describe, expect, it } from 'vitest'
import { WISDOM_TOPIC_LIST } from '@/lib/wisdom-topics'
import { searchContent, type SearchablePhilosopher, type SearchableQuote } from '@/lib/content-search'

const philosophers: SearchablePhilosopher[] = [
  {
    id: '1',
    name: '프리드리히 니체',
    nameEn: 'Friedrich Nietzsche',
    era: '근대',
    region: '서양',
    years: '1844–1900',
    keywords: ['의지', '가치'],
    coreIdea: '자신의 삶을 긍정하라',
  },
  {
    id: '2',
    name: '에픽테토스',
    nameEn: 'Epictetus',
    era: '고대',
    region: '서양',
    years: '50–135',
    keywords: ['통제', '수용'],
    coreIdea: '통제할 수 있는 것에 집중하라',
  },
]

const quotes: SearchableQuote[] = [
  {
    id: 'quote-1',
    philosopherId: '2',
    philosopherName: '세네카',
    philosopherNameEn: 'Seneca',
    text: '우리는 실제보다 상상 속에서 더 많은 고통을 겪는다',
    meaning: '불안은 대부분 미래에 대한 상상에서 비롯됩니다.',
    application: '통제 가능한 것과 불가능한 것을 나누어 보세요.',
    category: '불안',
    book: '편지',
    concerns: ['미래가 불안해요'],
  },
]

describe('searchContent', () => {
  it('finds a philosopher by Korean and English names', () => {
    expect(searchContent('니체', philosophers, []).philosophers[0]?.id).toBe('1')
    expect(searchContent('NIETZSCHE', philosophers, []).philosophers[0]?.id).toBe('1')
  })

  it('finds philosophers by ideas and keywords', () => {
    expect(searchContent('통제', philosophers, []).philosophers[0]?.id).toBe('2')
  })

  it('searches the full editorial guide content', () => {
    expect(searchContent('걱정', [], WISDOM_TOPIC_LIST).topics[0]?.slug).toBe('anxiety')
    expect(searchContent('사랑', [], WISDOM_TOPIC_LIST).topics[0]?.slug).toBe('relationships')
  })

  it('finds quotes by text, explanation, and philosopher', () => {
    expect(searchContent('상상', [], [], quotes).quotes[0]?.id).toBe('quote-1')
    expect(searchContent('불안', [], [], quotes).quotes[0]?.id).toBe('quote-1')
    expect(searchContent('세네카', [], [], quotes).quotes[0]?.id).toBe('quote-1')
  })

  it('requires every word in a multi-word query to match', () => {
    expect(searchContent('서양 통제', philosophers, []).philosophers.map((item) => item.id)).toEqual(['2'])
    expect(searchContent('동양 통제', philosophers, []).philosophers).toEqual([])
  })

  it('returns empty groups for a blank query', () => {
    expect(searchContent('   ', philosophers, WISDOM_TOPIC_LIST, quotes)).toEqual({ philosophers: [], topics: [], quotes: [], episodes: [] })
  })
})

describe('episode search', () => {
  it('finds interactive episodes by their themes', () => {
    const byRing = searchContent('반지', [], []).episodes.map((item) => item.id)
    expect(byRing).toContain('promise')
    const byCave = searchContent('동굴', [], []).episodes.map((item) => item.id)
    expect(byCave).toContain('plato')
    const byControl = searchContent('통제', [], []).episodes.map((item) => item.id)
    expect(byControl).toContain('control')
  })

  it('finds episodes by their questions', () => {
    const found = searchContent('보이는 것은', [], []).episodes.map((item) => item.id)
    expect(found[0]).toBe('plato')
  })

  it('returns no episodes for unrelated queries', () => {
    expect(searchContent('니체의 근본 정신', [], []).episodes).toEqual([])
  })
})
