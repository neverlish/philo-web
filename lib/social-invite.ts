import type { Choice } from './dilemmas'

// v1 fixes the seven initial dilemmas in their current order. No follow-ups.
export function guessPath(answers: readonly Choice[]) {
  if (answers.length !== 7) throw new Error('Incomplete quiz')
  return `/guess#guess=1.${parseInt(answers.join(''), 2).toString(36).padStart(2, '0')}`
}

export function readGuess(code: string): Choice[] | null {
  if (!/^1\.[0-9a-z]{2}$/.test(code)) return null
  const value = parseInt(code.slice(2), 36)
  if (value >= 128) return null
  return [...value.toString(2).padStart(7, '0')].map(bit => bit === '1' ? 1 : 0)
}

// Stable IDs keep existing gifts intact if the wall is rearranged.
const paintings = ['night', 'sunrise', 'wanderer', 'kiss', 'hay', 'ship', 'temeraire']

export function giftPath(slugs: string[]) {
  const ids = slugs.map(slug => paintings.indexOf(slug))
  if (ids.length !== 3 || ids.includes(-1) || new Set(ids).size !== 3) throw new Error('Invalid gift')
  return `/gallery/gift#gift=1.${ids.join('')}`
}

export function readGift(code: string) {
  if (!/^1\.[0-6]{3}$/.test(code)) return null
  const slugs = [...code.slice(2)].map(id => paintings[Number(id)])
  return new Set(slugs).size === 3 ? slugs : null
}

export function prepareSocialEntry() {
  const url = new URL(window.location.href)
  const kind = url.pathname === '/guess' ? 'guess' : url.pathname === '/gallery/gift' ? 'gift' : null
  if (!kind || !url.hash.startsWith(`#${kind}=`)) return
  const code = url.hash.slice(kind.length + 2)
  const valid = kind === 'guess' ? readGuess(code) : readGift(code)
  url.hash = ''
  history.replaceState({ ...history.state, socialInvite: { kind, code: valid ? code : 'invalid' } }, '', url)
}
