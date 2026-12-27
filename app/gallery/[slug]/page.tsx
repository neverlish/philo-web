import { notFound } from 'next/navigation'
import { Gallery } from '@/components/explorer/gallery'
import { gallery, galleryPath } from '@/lib/gallery'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return gallery.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const work = gallery.find(item => item.slug === slug)
  if (!work) notFound()
  const title = `${work.image.label} — 시선의 미술관`
  const description = `${work.image.alt}. 그림 속 어디에 먼저 눈이 갔나요? 시선이 머문 곳에서 나를 돌아보는 질문을 만나보세요.`
  const images = [{ url: work.image.src, width: work.width, height: work.height, alt: work.image.alt }]
  return {
    title, description, alternates: { canonical: galleryPath(work) },
    openGraph: { title, description, images, url: galleryPath(work) },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

export default async function PaintingPage({ params }: Props) {
  const { slug } = await params
  const index = gallery.findIndex(item => item.slug === slug)
  if (index < 0) notFound()
  return <Gallery key={slug} index={index} />
}
