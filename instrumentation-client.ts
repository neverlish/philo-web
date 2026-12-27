import { prepareCompareEntry } from '@/lib/practice-compare'
import { prepareDilemmaEntry } from '@/lib/dilemma-invite'

// Next runs this before hydration and the analytics provider's first pageview.
prepareCompareEntry()
prepareDilemmaEntry()
window.addEventListener('hashchange', prepareCompareEntry)
window.addEventListener('hashchange', prepareDilemmaEntry)
