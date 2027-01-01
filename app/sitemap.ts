import type { MetadataRoute } from 'next'
import { supabase } from '@/lib/supabase'
import { PHILOSOPHER_TYPES } from '@/lib/quiz'
import { getPhilosopherPath } from '@/lib/philosopher-slugs'
import { WISDOM_TOPIC_LIST } from '@/lib/wisdom-topics'
import { PHILOSOPHER_PAGE_UPDATED_AT } from '@/lib/philosopher-guides'
import { gallery, galleryPath } from '@/lib/gallery'
import { QUESTIONS } from '@/lib/dilemmas'
import { EXPLORER_PAGES, EXPLORER_SLUGS } from '@/lib/explorer/pages'
import { PAGE_VISUALS, visualPath, EXPLORER_UPDATED_AT } from '@/lib/explorer/visual-assets'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://philo-web.vercel.app'

  const { data: philosophers } = await supabase
    .from('philosophers')
    .select('id, name_en, updated_at')

  const philosopherUrls: MetadataRoute.Sitemap = (philosophers ?? []).map((p) => ({
    url: `${siteUrl}${getPhilosopherPath(p.id, p.name_en)}`,
    lastModified: new Date(Math.max(
      new Date(PHILOSOPHER_PAGE_UPDATED_AT).getTime(),
      p.updated_at ? new Date(p.updated_at).getTime() || 0 : 0,
    )),
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  const typeResultUrls: MetadataRoute.Sitemap = Object.keys(PHILOSOPHER_TYPES).map((key) => ({
    url: `${siteUrl}/type/result/${key}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const wisdomUrls: MetadataRoute.Sitemap = WISDOM_TOPIC_LIST.map((topic) => ({
    url: `${siteUrl}/wisdom/${topic.slug}`,
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  return [
    {
      url: siteUrl,
      lastModified: '2026-12-27',
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${siteUrl}/council`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/type`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/wisdom`,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...philosopherUrls,
    { url: `${siteUrl}/practice/control`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/practice/friendship`, lastModified: '2026-09-26', images: [`${siteUrl}/explorer/aristotle-scene-v2.webp`], changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/practice/promise`, lastModified: '2026-12-14', images: [`${siteUrl}/explorer/plato-oil-v1.webp`], changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/practice/theseus`, lastModified: '2026-12-27', images: [`${siteUrl}/explorer/theseus-ship-pd.webp`], changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/practice/recurrence`, lastModified: '2026-12-14', images: [`${siteUrl}/explorer/friedrich-wanderer-pd.webp`], changeFrequency: 'monthly', priority: 0.8 },
    ...typeResultUrls,
    ...wisdomUrls,
    { url: `${siteUrl}/guess`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/gallery/gift`, images: [`${siteUrl}/explorer/exhibition-cover.webp`], changeFrequency: 'monthly', priority: 0.8 },
    ...QUESTIONS.map(scene => ({
      url: `${siteUrl}/question/${scene.slug}`,
      images: [`${siteUrl}${scene.art.src}`],
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    { url: `${siteUrl}/gallery/mine`, images: [`${siteUrl}/explorer/exhibition-cover.webp`], changeFrequency: 'monthly', priority: 0.8 },
    ...gallery.map(work => ({
      url: `${siteUrl}${galleryPath(work)}`,
      images: [`${siteUrl}${work.image.src}`],
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...EXPLORER_SLUGS.map((slug) => ({
      url: `${siteUrl}${EXPLORER_PAGES[slug].path}`,
      lastModified: EXPLORER_UPDATED_AT,
      images: PAGE_VISUALS[slug].map(id => `${siteUrl}${visualPath(id)}`),
      changeFrequency: 'monthly' as const,
      priority: slug === 'index' ? 0.9 : 0.8,
    })),
  ]
}
