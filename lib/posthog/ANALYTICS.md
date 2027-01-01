# Practice and explorer analytics

## Application events

Uses the existing PostHog client. Custom events are enabled only in production
with `NEXT_PUBLIC_POSTHOG_KEY` and respect capture opt-out. Existing page views
and authentication identification are unchanged.

| Area | Events |
| --- | --- |
| Anonymous comparison | `question_poll_viewed`, `question_poll_join_clicked`, `question_poll_refresh_clicked`, `question_poll_submitted`, `question_poll_duplicate`, `question_poll_failed` |
| Home standalone questions | `spotlight_viewed`, `spotlight_switch_clicked`, `spotlight_choice_clicked`, `spotlight_followup_clicked`, `spotlight_completed`, `spotlight_portrait_clicked` |
| Home collection and stories | `home_collection_clicked`, `home_question_clicked`, `question_story_clicked` (download request, not a confirmed save) |
| Friend quiz | `guess_entry_clicked`, `guess_viewed`, `guess_completed`, `guess_invite_viewed`, `guess_result_viewed`, `guess_reply_clicked` |
| Gallery gifts | `gift_entry_clicked`, `gift_viewed`, `gift_completed`, `gift_invite_viewed`, `gift_reply_clicked` |
| Single dilemma | `question_viewed`, `question_choice_clicked`, `question_completed`, `question_quiz_clicked`, `question_next_clicked` |
| Gallery | `gallery_entry_clicked`, `gallery_viewed`, `gallery_detail_clicked`, `gallery_markers_clicked`, `gallery_work_clicked`, `gallery_next_clicked`, `gallery_home_clicked`, `gallery_profile_clicked` |
| Gallery links | `gallery_link_clicked`, `gallery_link_copied`, `gallery_copy_failed` |
| Personal exhibition | `exhibition_entry_clicked`, `exhibition_viewed`, `exhibition_pick_clicked`, `exhibition_remove_clicked`, `exhibition_swap_clicked`, `exhibition_completed`, `exhibition_edit_clicked`, `exhibition_restart_clicked` |
| Exhibition navigation | `exhibition_home_clicked`, `exhibition_gallery_clicked`, `exhibition_profile_clicked` |
| Exhibition PNG | `exhibition_card_completed`, `exhibition_card_failed`, `exhibition_download_clicked`, `exhibition_share_clicked`, `exhibition_share_completed`, `exhibition_share_failed` |
| Portrait PNG | `portrait_download_clicked`, `portrait_share_clicked`, `portrait_share_completed`, `portrait_share_failed` |
| Council | `council_entry_clicked`, `council_viewed`, `council_example_clicked`, `council_submitted`, `council_completed`, `council_failed`, `council_cancel_clicked`, `council_edit_clicked` |
| Council follow-up | `council_perspective_clicked`, `council_reselect_clicked`, `council_home_clicked`, `council_profile_clicked` |
| Control practice | `control_practice_started`, `control_practice_completed`, `control_practice_reset` |
| Dialogue lifecycle | `dialogue_started`, `dialogue_message_submitted`, `dialogue_reply_received`, `dialogue_request_failed`, `dialogue_ended`, `dialogue_resumed` |
| Reflection tools | `dialogue_rewrite_used`, `dialogue_experiment_opened`, `dialogue_experiment_used`, `dialogue_reflection_compared` |
| Optional prescription | `dialogue_prescription_requested`, `dialogue_prescription_received`, `dialogue_prescription_failed` |
| API outcome | `preview_generation_succeeded`, `preview_generation_failed` |

Home spotlight events can include the public `topic` (`love`, `billion`, `ten`).
The two choices never count toward the seven-round portrait or friend quiz.
Client properties are allowlisted in `practice-events.ts`: entry mode, intent,
turn count, fixed failure/end reason, interruption flag, and schema version.
No concern, answer, reflection, selected answer, or raw error is included.
Completion means the user submitted the practice, not that learning was proven.

The comparison reads totals after a round. Only an explicit opt-in sends
the first choice and whether it changed to the poll API. No receipt, choice,
change flag, or count enters analytics. `question_poll_submitted` counts
confirmed new votes only. Participation is per question and browser storage,
not verified unique people. Clearing storage or changing devices can allow
another response. Each follow-up rate uses only its own first-choice group.

For `guess`, `gift` and `question`, `_link_copied` and `_share_completed`
mean the browser API resolved, not message delivery. `_send_failed` offers
manual copy. On link events, `entry: true` denotes a reply from a received
quiz/gift or sharing from a single question page. Count actual invite opens
separately; these are not necessarily new people. `_invalid_viewed` means
a malformed quiz or gift. `question_viewed` uses `entry: true` for the
public `?via=share` marker, never a sender identifier or answer.

API outcomes are scheduled after the response using the initialized client's
distinct/session IDs. Requests without valid correlation headers are skipped.
Server properties contain mode, HTTP status, session ID and schema version only.
An API success does not prove that the browser received/rendered the answer;
use `dialogue_reply_received` for that. Infrastructure/WAF rejections that do not
reach the handler cannot generate a server outcome.

Suggested funnels: start → message submitted → reply received → reflection
compared; control practice started → completed. Filter by `entry` to distinguish
direct dialogue from a prescription follow-up. Client and server success events
are separate measurements, not additive conversion counts.

For the council, distinguish local examples (`council_example_clicked`) from
`council_submitted` → `council_completed` → `council_perspective_clicked`.
Completion includes safety guidance; do not record its category, the selected
perspective, or the text. Follow-up turns use the existing dialogue events.
Image sharing completion means the native share API resolved, not a confirmed
social post. Download clicks are not confirmed saves.

Gallery links identify the public painting only. Do not include a visitor's
point of interest or corresponding prompt in links or event properties.
Personal exhibitions use local state. Never include the artworks, sequence,
title, or file in analytics. Opening a show and rendering its PNG are separate.

## Public explorer pages

Six public routes under `/explore` use the existing initialized PostHog client
through `explorer-events.ts`. They emit production action events, including
`explorer_entry_clicked`, `explorer_started`, `explorer_scene_changed`,
`explorer_sequence_traversed`, philosopher/relation selection, reading and
experiment interactions. Loading failures use `explorer_load_failed` with a
fixed category, never a raw exception. Development and opt-out skip capture.

All properties are allowlisted public IDs, scene indices or booleans. The scene
container is masked and excluded from autocapture; selected answer values and
text are never manually captured. Existing page-view and login behavior is reused.
There is no new server mutation: scenes are local interactions. The existing
preview API outcome events described above cover the instrumented server work.

Suggested funnel: entry clicked → started → scene changed → sequence traversed.
Entry clicks now include the allowlisted `source` (`home` or `philosopher`).
On philosopher pages, `feature` is the destination experience and `philosopher`
identifies the public guide. On home it remains `index`. Older entry events have
no source; do not interpret missing values as a particular entry point. Source
is a click property, not a persisted user/session property; compare funnels by
the entry event's source rather than expecting it on all later events.
Filter by `feature` (index, map, plato, aristotle, descartes, compare). A full
traversal means each scene has been visited, not understanding or learning.
Server-rendered metadata, descriptions and links are defined in
`lib/explorer/pages.ts`; the same registry supplies the sitemap.

### Continuation tracking on public pages

Aristotle's painting keeps a fixed editorial utterance while the user switches
three situations. `explorer_table_context_changed` records only `scene_index`
(0–2). Re-selecting the active situation does not emit. The initial situation
counts as presented; once all three have been presented,
`explorer_table_contexts_explored` fires once per mount, not proof of reading or
learning. No response selection, free text, extra pageview or API is introduced.
The interactive area is excluded from autocapture. Existing API outcomes and
login identification remain unchanged.

Plato's painting includes a local horizontal inspection control. Its distinct
`explorer_looking_started` and `explorer_looking_revealed` events fire once per
mount (first value change and crossing position 75). `explorer_looking_reset`
records an explicit reset; reset does not clear the once-per-mount milestones.
The reveal event means reaching a viewport position, not image loading or learning.
No slider values, pointer coordinates, or answers are captured. It does not emit
the existing five-scene `explorer_started`, avoiding duplicate funnel starts.
No new API is used; existing server outcomes and authentication tracking stay intact.

`explorer_artwork_opened` records an explicit click on the large-image link,
with current `feature` and allowlisted `visual_id` (plato, aristotle, descartes,
academy). It means intent to open, not proof the new tab loaded or learning occurred.
No image URL, alt text, user answer or new pageview event is added. Artwork loading
and passive scrolling are not counted as actions. Images remain ordinary crawlable
links with a new-tab notice. No server mutation is introduced.

`explorer_navigation_clicked` includes `feature` (the current experience),
`destination` (the next experience) and `placement` (`scene`, `recommendation`,
or `footer`). A destination of `map` identifies relationship-map entry.
`explorer_guide_clicked` captures the public philosopher ID; `explorer_home_clicked`
captures an explicit home click. Neither means the destination finished loading
or the user abandoned the service. Existing page views can confirm arrival.
Older navigation events lack placement; treat them as unknown, not as scene clicks.

Dialog `explorer_reading_closed` is emitted by native `close`, covering Escape
and buttons without double counting. A close does not imply the text was read.
Recommendations are static editorial suggestions, not inferred user profiles.
No new API or server-side action is introduced; existing API outcome tracking
and login identification remain unchanged.

## Local explorer prototypes

The seven `docs/philosophy-explorer-*.html` prototypes load
`../lib/posthog/explorer-prototype-events.js`. They remain ignored local files,
not production routes. Their events are **not sent to PostHog**.

The instrumentation records first interaction, philosopher/relation selection,
navigation destination, scene changes, full sequence traversal, experiment
interaction, reading, motion preference and resets. Only fixed public IDs,
indices and booleans are recorded, never answers or URL query strings.

Inspect in browser console:

```js
window.PhiloExplorerAnalytics.getEvents()
window.addEventListener('philo:analytics', event => console.log(event.detail))
window.PhiloExplorerAnalytics.clear()
```

The buffer holds at most 200 events, clears on navigation/reload, and uses no
SDK, network, cookies or persistent storage. All events have
`environment: 'prototype'`. A traversal requires visiting all scenes and is not
a learning/completion claim. `clear()` clears the buffer, not once-per-visit flags.
These original local files stay separate from the production routes above.

## Verification

### Friendship reflection

Home entry: `home_practice_scene_changed` records only a change, not the selected
situation (reselects are ignored). `home_practice_opened` records public destination
`friendship` or `control`; `home_reflection_resume_clicked` is only intent to resume,
not evidence of an existing record or successful restore. No text or local storage
is read by these events. Existing server preview outcome and auth identification
remain unchanged; this release adds no server mutation. Production-only events
respect capture opt-out and swallow SDK failures.

Public route `/practice/friendship` connects a fictional everyday situation to
Aristotle's context exercise, before/after reflection and an optional life experiment.
`explorer_reflection_started`, `compared`, and `reviewed` (all with the
`explorer_reflection_` prefix) count their explicit action once per mount.
Compared means opening the comparison, not changed understanding; reviewed means
pressing a review prompt, not completing the experiment. Saved/resumed/deleted
are emitted only after successful local storage operations; storage_failed covers
browser failures without exception details. Resumed is not proof of next-day return.
All use `feature: aristotle`, with no writing, experiment choice or review answer.
The whole reflection region excludes autocapture and masks session replay.

No new API, account storage or AI call is involved. Writing is memory-only until
the explicit save button overwrites one unencrypted browser record at
`philo.friendship-reflection.v1`. Loading is also explicit. Records older than 30 days
are rejected, not automatically deleted. Explicit deletion removes only that key.
No live ingestion or retention improvement is established by this implementation.

```sh
npx vitest run lib/posthog components/practice app/api/prescription/preview/route.test.ts app/preview/dialogue
npx tsc --noEmit
```

Unit tests do not send real events. Deployment and production ingestion checks
are separate steps; no live events are implied by local test success.
