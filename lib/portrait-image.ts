import type { portrait } from './dilemma-results'

const portraitWaves = Array.from({ length: 13 }, (_, i) =>
  `M0 ${21 + i * 5} Q48 ${7 + i * 4} 120 ${40 + i * 3} T244 ${47 + i * 2.5} T320 ${26 + i * 4}`)

// Draw only the personal card, never the surrounding invite or comparison.
export async function renderPortrait(result: ReturnType<typeof portrait>): Promise<File> {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const fonts = getComputedStyle(document.documentElement)
  const serif = fonts.getPropertyValue('--font-serif').trim() || 'serif'
  const sans = fonts.getPropertyValue('--font-sans').trim() || 'sans-serif'
  await document.fonts.ready

  const ink = ctx.createLinearGradient(0, 0, 500, 1350)
  ink.addColorStop(0, '#334e43')
  ink.addColorStop(1, '#21372f')
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.strokeStyle = '#958a66'
  ctx.lineWidth = 2
  ctx.strokeRect(24, 24, 1032, 1302)
  const image = new Image()
  image.src = result.artwork.src
  try {
    await image.decode()
    const cropHeight = image.naturalWidth / 3.6
    const top = (image.naturalHeight - cropHeight) * result.artwork.focus / 100
    ctx.drawImage(image, 0, top, image.naturalWidth, cropHeight, 60, 60, 960, 267)
    const shade = ctx.createLinearGradient(0, 224, 0, 327)
    shade.addColorStop(0, 'transparent')
    shade.addColorStop(1, '#000000aa')
    ctx.fillStyle = shade
    ctx.fillRect(60, 224, 960, 103)
    ctx.fillStyle = '#fffaf2'
    ctx.font = `26px ${sans}`
    ctx.fillText(result.artwork.label, 88, 300)
  } catch {
    // A missing artwork should not take away the offline export.
    ctx.save()
    ctx.translate(60, 65)
    ctx.scale(3, 3)
    ctx.fillStyle = '#e9b87d'
    ctx.beginPath()
    ctx.arc(233, 30, 21, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#b2c5af'
    ctx.lineWidth = 0.85
    for (const wave of portraitWaves) ctx.stroke(new Path2D(wave))
    ctx.restore()
  }

  function text(value: string, y: number, size: number, color = '#fffaf2', family = sans) {
    if (!ctx) return
    ctx.fillStyle = color
    ctx.font = `${size}px ${family}`
    let line = ''
    for (const word of value.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (ctx.measureText(next).width > 904) {
        ctx.fillText(line, 88, y)
        y += size * 1.5
        line = word
      } else line = next
    }
    ctx.fillText(line, 88, y)
  }

  text('오늘의철학   /   나의 가치관 초상화', 380, 32, '#f1ce9b')
  text(result.title, 484, 56, '#fffaf2', serif)
  text(`일곱 장면 중 ${result.changes}곳에서 선택이 달라졌어요.`, 585, 36, '#d8e2d7')
  result.highlights.forEach((scene, i) => {
    const y = 650 + i * 270
    ctx.fillStyle = '#ffffff55'
    ctx.fillRect(88, y, 904, 2)
    text(`${scene.changed ? '마음이 바뀐 순간' : '지켜낸 선택'}  ·  ${scene.theme}`, y + 63, 32, '#f1ce9b')
    text(scene.insight, y + 138, 40)
  })
  text('일곱 가지 딜레마     ·     philo-web.vercel.app', 1260, 30, '#d8e2d7')
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('PNG unavailable')
  return new File([blob], '오늘의철학-가치관-초상화.png', { type: 'image/png' })
}
