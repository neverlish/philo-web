import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it, vi } from 'vitest'
import { EXPLORER_SLUGS, EXPLORER_PAGES } from './pages'
import { PAGE_VISUALS, visualPath, EXPLORER_UPDATED_AT } from './visual-assets'
import { explorerMetadata } from '@/components/explorer/explorer-page'
import sitemap from '@/app/sitemap'

vi.mock('@/lib/supabase', () => ({ supabase: { from: () => ({ select: async () => ({ data: [] }) }) } }))
it.each(EXPLORER_SLUGS)('%s has existing share images and image sitemap entries', async slug => {
  const images = PAGE_VISUALS[slug].map(visualPath)
  for (const image of images) expect(existsSync(resolve(process.cwd(), `public${image}`))).toBe(true)
  // 질문 카드가 있는 철학자는 공유 미리보기가 카드 이미지를, 나머지는 첫 장면을 가리킨다
  const expectedOg = ['plato', 'aristotle', 'descartes'].includes(slug) ? `/cards/${slug}` : images[0]
  expect(explorerMetadata(slug).openGraph?.images).toEqual(expect.arrayContaining([expect.objectContaining({ url: expectedOg })]))
  const entry = (await sitemap()).find(item => item.url.endsWith(EXPLORER_PAGES[slug].path))!
  expect(entry.lastModified).toBe(EXPLORER_UPDATED_AT)
  expect(entry.images).toHaveLength(images.length)
  images.forEach((image, index) => expect(entry.images?.[index]).toMatch(new RegExp(`${image}$`)))
})
