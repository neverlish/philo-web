import { notFound } from 'next/navigation'
import { SingleQuestion } from '@/components/home/dilemma'
import { QUESTIONS } from '@/lib/dilemmas'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export function generateStaticParams() {
  return QUESTIONS.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const scene = QUESTIONS.find(item => item.slug === slug)
  if (!scene) notFound()
  const title = scene.question.replace('\n', ' ')
  const description = `너라면 어떻게 할래? ${scene.options.join(' vs ')}. 조건이 달라져도 같은 선택을 할까요?`
  const url = `/question/${slug}`
  const images = [{ url: `/questions/${slug}.jpg`, width: 1200, height: 630, alt: title }]
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const index = QUESTIONS.findIndex(item => item.slug === slug)
  if (index < 0) notFound()
  return <SingleQuestion key={slug} index={index} />
}
