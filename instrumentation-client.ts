import { prepareCompareEntry } from '@/lib/practice-compare'
import { prepareDilemmaEntry } from '@/lib/dilemma-invite'
import { prepareSocialEntry } from '@/lib/social-invite'

// Next runs this before hydration and the analytics provider's first pageview.
prepareCompareEntry()
prepareDilemmaEntry()
prepareSocialEntry()
window.addEventListener('hashchange', prepareCompareEntry)
window.addEventListener('hashchange', prepareDilemmaEntry)
window.addEventListener('hashchange', prepareSocialEntry)
