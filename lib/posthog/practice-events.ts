import posthog from 'posthog-js'

type PracticeEvent =
  | 'question_poll_viewed' | 'question_poll_join_clicked' | 'question_poll_refresh_clicked'
  | 'question_poll_submitted' | 'question_poll_duplicate' | 'question_poll_failed'
  | 'home_collection_clicked' | 'home_question_clicked' | 'question_story_clicked'
  | 'spotlight_viewed' | 'spotlight_switch_clicked' | 'spotlight_choice_clicked'
  | 'spotlight_followup_clicked' | 'spotlight_completed' | 'spotlight_portrait_clicked'
  | `${'guess' | 'gift' | 'question'}_${'share_clicked' | 'link_clicked' | 'share_completed' | 'link_copied' | 'send_failed' | 'viewed' | 'home_clicked' | 'completed'}`
  | `${'guess' | 'gift'}_${'entry_clicked' | 'invite_viewed' | 'invalid_viewed' | 'reply_clicked' | 'edit_clicked' | 'profile_clicked'}`
  | 'guess_choice_clicked' | 'guess_back_clicked' | 'guess_result_viewed'
  | 'gift_pick_clicked' | 'gift_remove_clicked' | 'gift_swap_clicked' | 'gift_gallery_clicked'
  | 'question_choice_clicked' | 'question_back_clicked' | 'question_quiz_clicked' | 'question_next_clicked'
  | 'exhibition_entry_clicked' | 'exhibition_viewed' | 'exhibition_pick_clicked' | 'exhibition_remove_clicked'
  | 'exhibition_swap_clicked' | 'exhibition_completed' | 'exhibition_edit_clicked' | 'exhibition_restart_clicked'
  | 'exhibition_home_clicked' | 'exhibition_gallery_clicked' | 'exhibition_profile_clicked'
  | 'exhibition_card_completed' | 'exhibition_card_failed' | 'exhibition_download_clicked'
  | 'exhibition_share_clicked' | 'exhibition_share_completed' | 'exhibition_share_failed'
  | 'gallery_entry_clicked' | 'gallery_viewed' | 'gallery_home_clicked' | 'gallery_profile_clicked'
  | 'gallery_detail_clicked' | 'gallery_markers_clicked' | 'gallery_next_clicked' | 'gallery_work_clicked'
  | 'gallery_link_clicked' | 'gallery_link_copied' | 'gallery_copy_failed'
  | 'dilemma_viewed' | 'dilemma_choice_clicked' | 'dilemma_followup_viewed' | 'dilemma_followup_clicked'
  | 'dilemma_round_completed' | 'dilemma_next_clicked' | 'dilemma_back_clicked'
  | 'dilemma_completed' | 'dilemma_restart_clicked' | 'dilemma_compare_clicked'
  | 'dilemma_invite_viewed' | 'dilemma_portrait_viewed' | 'dilemma_comparison_viewed'
  | 'dilemma_comparison_details_clicked'
  | 'dilemma_art_clicked' | 'dilemma_art_closed'
  | 'dilemma_share_clicked' | 'dilemma_share_completed' | 'dilemma_share_failed'
  | 'dilemma_link_clicked' | 'dilemma_link_copied' | 'dilemma_copy_failed'
  | 'portrait_download_clicked' | 'portrait_share_clicked' | 'portrait_share_completed' | 'portrait_share_failed'
  | 'council_entry_clicked' | 'council_viewed' | 'council_example_clicked' | 'council_submitted'
  | 'council_completed' | 'council_failed' | 'council_cancel_clicked' | 'council_edit_clicked'
  | 'council_perspective_clicked' | 'council_home_clicked' | 'council_profile_clicked' | 'council_reselect_clicked'
  | 'control_practice_started' | 'control_practice_completed' | 'control_practice_reset'
  | 'promise_practice_started' | 'promise_practice_reasons_explored' | 'promise_practice_compared'
  | 'theseus_practice_started' | 'theseus_practice_criteria_explored' | 'theseus_practice_compared'
  | 'theseus_compare_link_clicked' | 'theseus_compare_link_copied' | 'theseus_compare_copy_failed'
  | 'theseus_compare_landed' | 'theseus_compare_revealed'
  | 'recurrence_practice_started' | 'recurrence_practice_moments_explored' | 'recurrence_practice_compared'
  | 'dialogue_started' | 'dialogue_message_submitted' | 'dialogue_reply_received'
  | 'dialogue_request_failed' | 'dialogue_ended' | 'dialogue_resumed'
  | 'dialogue_rewrite_used' | 'dialogue_experiment_opened' | 'dialogue_experiment_used'
  | 'dialogue_reflection_compared'
  | 'dialogue_prescription_requested' | 'dialogue_prescription_received' | 'dialogue_prescription_failed'

type PracticeProperties = {
  topic?: 'love' | 'billion' | 'ten'
  round?: number
  entry?: boolean
  intent?: 'explore' | 'summarize'
  turn_count?: number
  reason?: 'manual' | 'summary' | 'timeout' | 'request_failed'
  interrupted?: boolean
}

function enabled() {
  return process.env.NODE_ENV === 'production' && !!process.env.NEXT_PUBLIC_POSTHOG_KEY
}

// No concern, reply, reflection, selected answer, or raw exception may enter analytics.
export function trackPractice(event: PracticeEvent, properties: PracticeProperties = {}) {
  if (!enabled()) return
  try {
    if (posthog.has_opted_out_capturing()) return
    const safe: PracticeProperties = {}
    if (event.startsWith('spotlight_') && ['love', 'billion', 'ten'].includes(properties.topic ?? '')) safe.topic = properties.topic
    if (event.startsWith('dilemma_') && Number.isInteger(properties.round) && properties.round! >= 1 && properties.round! <= 7) safe.round = properties.round
    if (typeof properties.entry === 'boolean') safe.entry = properties.entry
    if (typeof properties.interrupted === 'boolean') safe.interrupted = properties.interrupted
    if (properties.intent === 'explore' || properties.intent === 'summarize') safe.intent = properties.intent
    if (Number.isInteger(properties.turn_count) && properties.turn_count! >= 0 && properties.turn_count! <= 16) safe.turn_count = properties.turn_count
    if (['manual', 'summary', 'timeout', 'request_failed'].includes(properties.reason ?? '')) safe.reason = properties.reason
    posthog.capture(event, { ...safe, analytics_schema_version: 1 })
  } catch { /* Analytics must never interrupt a private practice. */ }
}

export function practiceAnalyticsHeaders(): Record<string, string> {
  if (!enabled()) return {}
  try {
    if (posthog.has_opted_out_capturing()) return {}
    const distinctId = posthog.get_distinct_id()
    const sessionId = posthog.get_session_id()
    if (!distinctId || !sessionId) return {}
    return { 'X-POSTHOG-DISTINCT-ID': distinctId, 'X-POSTHOG-SESSION-ID': sessionId }
  } catch { return {} }
}
