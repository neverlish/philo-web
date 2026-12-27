import type { GalleryWork } from './gallery'

export type Exhibition = {
  works: [GalleryWork, GalleryWork, GalleryWork]
  date: string
}

export async function renderExhibition({ works, date }: Exhibition) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')

  const fonts = getComputedStyle(document.documentElement)
  const serif = fonts.getPropertyValue('--font-serif').trim() || 'serif'
  const sans = fonts.getPropertyValue('--font-sans').trim() || 'sans-serif'
  const title = works[0].exhibition.title
  const line = works[1].exhibition.line
  const question = works[2].exhibition.question
  const loading = works.map(async work => {
    const image = new Image()
    image.src = work.image.src
    await image.decode()
    return image
  })
  const ready = Promise.allSettled([
    document.fonts.load(`72px ${serif}`, title + question),
    document.fonts.load(`34px ${sans}`, line + '오늘의철학 나의 작은 전시' + works.map(work => work.image.label).join('')),
  ])
  const images = await Promise.all(loading)
  await ready

  ctx.fillStyle = '#f6f0df'
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.strokeStyle = '#9b967c'
  ctx.lineWidth = 2
  ctx.strokeRect(24, 24, 1032, 1302)
  ctx.fillStyle = '#925030'
  ctx.font = `32px ${sans}`
  ctx.fillText('나의 작은 전시', 68, 100)
  ctx.textAlign = 'right'
  ctx.fillText(date.replaceAll('-', ' . '), 1012, 100)
  ctx.textAlign = 'left'
  ctx.fillStyle = '#213a31'
  ctx.font = `73px ${serif}`
  ctx.fillText(title, 66, 210, 948)

  // The lead artwork spans both columns. Match the visual focus of the gallery crops.
  const frames = [[68, 265, 944, 342], [68, 621, 465, 275], [547, 621, 465, 275]]
  images.forEach((image, i) => {
    const [x, y, w, h] = frames[i]
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
    const left = (image.naturalWidth - w / scale) / 2
    // The wide lead frame would otherwise cut off the wanderer's head.
    const focus = i === 0 && works[i].slug === 'wanderer' ? 39 : works[i].image.focus
    const top = (image.naturalHeight - h / scale) * focus / 100
    ctx.drawImage(image, left, top, w / scale, h / scale, x, y, w, h)
  })
  ctx.font = `35px ${sans}`
  ctx.fillText(line, 68, 978, 944)
  ctx.font = `42px ${serif}`
  let row = ''
  let y = 1072
  for (const word of question.split(' ')) {
    const next = row ? `${row} ${word}` : word
    if (ctx.measureText(next).width > 916) {
      ctx.fillText(row, 68, y)
      y += 62
      row = word
    } else row = next
  }
  ctx.fillText(row, 68, y)
  ctx.fillStyle = '#9b967c'
  ctx.fillRect(68, 1180, 944, 2)
  ctx.fillStyle = '#535a4b'
  ctx.font = `24px ${sans}`
  ctx.fillText(works.map(item => item.image.label).join('   /   '), 68, 1231, 944)
  ctx.font = `28px ${sans}`
  ctx.fillText('오늘의철학   ·   시선의 미술관', 68, 1290)
  ctx.textAlign = 'right'
  ctx.fillText('philo-web.vercel.app', 1012, 1290)
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('PNG unavailable')
  return new File([blob], `오늘의철학-나의전시-${date}.png`, { type: 'image/png' })
}
