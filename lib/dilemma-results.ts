import { DILEMMAS, type Choice } from './dilemmas'
import { art } from './dilemma-art'

export function portrait(answers: readonly Choice[]) {
  const scenes = DILEMMAS.map((item, i) => {
    const first = answers[i * 2]
    const second = answers[i * 2 + 1]
    return { ...item, first, second, changed: first !== second, insight: item.insights[first][second] }
  })
  const changed = scenes.filter(scene => scene.changed)
  const kept = scenes.filter(scene => !scene.changed)
  const edition = changed.length === 0 ? { title: '일곱 번 지킨 첫마음', artwork: art.wanderer }
    : kept.length === 0 ? { title: '매번 새로 그린 기준', artwork: art.night }
    : changed.length <= 2 ? { title: '뚜렷한 기준, 뜻밖의 예외', artwork: art.hay }
    : kept.length <= 2 ? { title: '달라지는 마음속 한결같은 기준', artwork: art.temeraire }
    : { title: '원칙과 사정 사이의 균형', artwork: art.sunrise }
  // Show a counterexample as well as the main pattern, even on uniform runs.
  const highlights = [kept[0] ?? changed[1], changed[0] ?? kept[1]]
  return { scenes, ...edition, highlights, changes: changed.length }
}

export function compareDilemmas(mine: readonly Choice[], friend: readonly Choice[]) {
  const rows = DILEMMAS.map((item, i) => {
    const sameStart = mine[i * 2] === friend[i * 2]
    // Opposite starts lead to different circumstances, not the same second question.
    const sameFollowup = sameStart ? mine[i * 2 + 1] === friend[i * 2 + 1] : null
    return { item, sameStart, sameFollowup }
  })
  const shared = rows.filter(row => row.sameStart)
  const talkingPoint = rows.find(row => row.sameFollowup === false) ?? rows.find(row => !row.sameStart) ?? rows[0]
  return { rows, matches: shared.length, followupMatches: shared.filter(row => row.sameFollowup).length, talkingPoint }
}
