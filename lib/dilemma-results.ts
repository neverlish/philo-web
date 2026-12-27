import { DILEMMAS, type Choice } from './dilemmas'

export function portrait(answers: readonly Choice[]) {
  const scenes = DILEMMAS.map((item, i) => {
    const first = answers[i * 2]
    const second = answers[i * 2 + 1]
    return { ...item, first, second, changed: first !== second, insight: item.insights[first][second] }
  })
  const changed = scenes.filter(scene => scene.changed)
  const kept = scenes.filter(scene => !scene.changed)
  const title = changed.length === 0 ? '일곱 번 지킨 첫마음'
    : kept.length === 0 ? '매번 새로 그린 기준'
    : changed.length <= 2 ? '뚜렷한 기준, 뜻밖의 예외'
    : kept.length <= 2 ? '달라지는 마음속 한결같은 기준'
    : '원칙과 사정 사이의 균형'
  // Show a counterexample as well as the main pattern, even on uniform runs.
  const highlights = [kept[0] ?? changed[1], changed[0] ?? kept[1]]
  return { scenes, title, highlights, changes: changed.length }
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
