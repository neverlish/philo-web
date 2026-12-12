export const DISCOVERIES_KEY = 'philo.discoveries.v1'
export const DISCOVERY_KINDS = ['distinction', 'reason', 'question', 'unchanged', 'pause', 'practice'] as const
export type DiscoveryKind = typeof DISCOVERY_KINDS[number]

export const DISCOVERY_KIND_LABELS: Record<DiscoveryKind, string> = {
  distinction: '구분 하나',
  reason: '이유 하나',
  question: '남은 질문',
  unchanged: '생각은 그대로',
  pause: '판단 보류',
  practice: '오늘 가져갈 하나',
}

export type DiscoveryRecord = {
  version: 1
  id: string
  episode: string
  kind: DiscoveryKind
  text: string
  savedAt: number
}

const MAX_ENTRIES = 50
const MAX_TEXT = 140

function validRecord(value: unknown, now: number): DiscoveryRecord | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (record.version !== 1) return null
  if (typeof record.id !== 'string' || !record.id || record.id.length > 40) return null
  if (typeof record.episode !== 'string' || !record.episode || record.episode.length > 40) return null
  if (typeof record.kind !== 'string' || !(DISCOVERY_KINDS as readonly string[]).includes(record.kind)) return null
  if (typeof record.text !== 'string' || !record.text.trim() || record.text.length > MAX_TEXT) return null
  if (!Number.isFinite(record.savedAt) || (record.savedAt as number) > now) return null
  return {
    version: 1,
    id: record.id,
    episode: record.episode,
    kind: record.kind as DiscoveryKind,
    text: record.text,
    savedAt: record.savedAt as number,
  }
}

// Keeps valid entries and drops malformed ones rather than discarding the whole list.
export function parseDiscoveries(raw: string, now = Date.now()): DiscoveryRecord[] {
  try {
    const value = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    return value.slice(0, MAX_ENTRIES).map(entry => validRecord(entry, now)).filter((entry): entry is DiscoveryRecord => entry !== null)
  } catch { return [] }
}

export function loadDiscoveries(): DiscoveryRecord[] {
  try {
    const raw = localStorage.getItem(DISCOVERIES_KEY)
    return raw ? parseDiscoveries(raw) : []
  } catch { return [] }
}

function makeId(savedAt: number): string {
  const random = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10)
  return `d${savedAt.toString(36)}${random}`
}

// Returns the stored record, or null when the browser refuses the write.
export function saveDiscovery(input: { episode: string; kind: DiscoveryKind; text: string }): DiscoveryRecord | null {
  const text = input.text.trim().slice(0, MAX_TEXT)
  if (!text || !input.episode) return null
  try {
    const record: DiscoveryRecord = { version: 1, id: makeId(Date.now()), episode: input.episode, kind: input.kind, text, savedAt: Date.now() }
    const next = [record, ...loadDiscoveries()].slice(0, MAX_ENTRIES)
    localStorage.setItem(DISCOVERIES_KEY, JSON.stringify(next))
    return record
  } catch { return null }
}

export function removeDiscovery(id: string): boolean {
  try {
    const next = loadDiscoveries().filter(entry => entry.id !== id)
    localStorage.setItem(DISCOVERIES_KEY, JSON.stringify(next))
    return true
  } catch { return false }
}
