import type { Choice } from './dilemmas'

// v1 fixes the order of the seven scenes and their two choices. Bump the
// version before reordering. This is a compact link, not encryption.
const answerCount = 14

export function dilemmaInviteUrl(origin: string, answers: readonly Choice[]) {
  if (answers.length !== answerCount) throw new Error('Incomplete dilemma')
  const code = parseInt(answers.join(''), 2).toString(36).padStart(3, '0')
  return `${origin}/#duo=1.${code}`
}

export function decodeInvite(code: string): Choice[] | null {
  if (!/^1\.[0-9a-z]{3}$/.test(code)) return null
  const bits = parseInt(code.slice(2), 36).toString(2)
  if (bits.length > answerCount) return null
  return [...bits.padStart(answerCount, '0')].map(bit => bit === '1' ? 1 : 0)
}

export function prepareDilemmaEntry() {
  const url = new URL(window.location.href)
  if (url.pathname !== '/' || !url.hash.startsWith('#duo=')) return
  const code = url.hash.slice(5)
  url.hash = ''
  window.history.replaceState({
    ...window.history.state,
    dilemmaInvite: decodeInvite(code) ? code : 'invalid',
  }, '', url)
}
