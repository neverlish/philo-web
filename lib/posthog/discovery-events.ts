import posthog from 'posthog-js'
import { DISCOVERY_KINDS, type DiscoveryKind } from '@/lib/discoveries'
import { DISCOVERY_PROMPTS } from '@/lib/discovery-prompts'
import { WISDOM_TOPICS } from '@/lib/wisdom-topics'

const EVENTS = [
  'discovery_card_viewed',
  'discovery_option_selected',
  'discovery_saved',
  'discovery_completed_unsaved',
  'discovery_dismissed',
  'discovery_storage_failed',
  'thoughts_viewed',
  'thought_episode_clicked',
  'thought_deleted',
  'home_recall_clicked',
  'discovery_application_clicked',
] as const
export type DiscoveryEvent = typeof EVENTS[number]

// Episode and kind are whitelisted enums. The chosen or written text never enters analytics.
export function trackDiscovery(event: DiscoveryEvent, properties: { episode?: string; kind?: string } = {}) {
  if (process.env.NODE_ENV !== 'production' || !process.env.NEXT_PUBLIC_POSTHOG_KEY) return
  if (!(EVENTS as readonly string[]).includes(event)) return
  try {
    if (posthog.has_opted_out_capturing()) return
    const safe: Record<string, string> = {}
    if (typeof properties.episode === 'string' && (Object.hasOwn(DISCOVERY_PROMPTS, properties.episode) || Object.hasOwn(WISDOM_TOPICS, properties.episode))) safe.episode = properties.episode
    if (typeof properties.kind === 'string' && (DISCOVERY_KINDS as readonly string[]).includes(properties.kind)) safe.kind = properties.kind as DiscoveryKind
    posthog.capture(event, { ...safe, analytics_schema_version: 1 })
  } catch { /* Analytics cannot interrupt the ending. */ }
}
