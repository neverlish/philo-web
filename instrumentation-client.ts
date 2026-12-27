import { prepareCompareEntry } from '@/lib/practice-compare'

// Next runs this before hydration and the analytics provider's first pageview.
prepareCompareEntry()
window.addEventListener('hashchange', prepareCompareEntry)
