import { ImageResponse } from 'next/og'
import { readFileSync } from 'fs'
import path from 'path'
import { FEATURED_QUESTIONS } from '@/lib/featured-question'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ACCENT = '#9A5B38'

async function imageDataUri(publicPath: string): Promise<string | null> {
  try {
    const filePath = path.join(process.cwd(), 'public', publicPath.replace(/^\//, ''))
    const raw = readFileSync(filePath)
    // satori는 webp를 디코딩하지 못하므로 png로 변환한다
    const png = publicPath.endsWith('.webp')
      ? await (await import('sharp')).default(raw).png().toBuffer()
      : raw
    return `data:image/png;base64,${png.toString('base64')}`
  } catch {
    return null
  }
}

// SNS(Threads/인스타) 게시용 질문 카드를 렌더링하는 에셋 생성 라우트.
// 링크되지 않는 생성 전용 표면이며, 카드 이미지는 마케팅 게시물에 쓰인다.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const entry = FEATURED_QUESTIONS.find((q) => q.episode === slug)
  if (!entry) return new Response('unknown card', { status: 404 })

  const painting = await imageDataUri(entry.image)

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#F4F0E8' }}>
        {painting ? (
          // eslint-disable-next-line @next/next/no-img-element -- next/image는 ImageResponse 안에서 쓸 수 없다
          <img
            alt=""
            src={painting}
            width={470}
            height={630}
            style={{ width: 470, height: 630, objectFit: 'cover' }}
          />
        ) : null}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '58px 60px',
            color: '#29231F',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 19, color: ACCENT, letterSpacing: 4 }}>
            <span>오늘의철학</span>
            <span style={{ width: 60, height: 1, background: ACCENT }} />
            <span>오늘의 질문</span>
          </div>

          <div style={{ marginTop: 74, fontFamily: 'serif', fontSize: 46, fontWeight: 700, lineHeight: 1.42, letterSpacing: -1 }}>
            {entry.question}
          </div>
          <div style={{ marginTop: 30, fontSize: 22, lineHeight: 1.65, color: '#6F665E' }}>
            {entry.hook}
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: 48,
              left: 60,
              right: 60,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid #D8D0C2',
              paddingTop: 22,
            }}
          >
            <div style={{ fontSize: 19, color: '#29231F' }}>로그인 없이 3분, 질문 하나를 직접 겪어보는 체험</div>
            <div style={{ fontSize: 19, color: ACCENT }}>philo-web.vercel.app</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
