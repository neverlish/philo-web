import { ImageResponse } from 'next/og'
import { PHILOSOPHER_TYPES, type PhilosopherKey } from '@/lib/quiz'

export const runtime = 'edge'
export const alt = '오늘의철학 철학자 유형 결과'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  const type = PHILOSOPHER_TYPES[key as PhilosopherKey] ?? PHILOSOPHER_TYPES.socrates
  const accent = '#9A5B38'

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: '#F4F0E8',
          color: '#29231F',
          padding: '64px 76px',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 19, color: accent, letterSpacing: 4 }}>
          <span>오늘의철학</span>
          <span style={{ width: 72, height: 1, background: accent }} />
          <span>철학자 유형 테스트</span>
        </div>

        <div style={{ marginTop: 68, fontSize: 24, color: accent, letterSpacing: 6 }}>나의 철학자 유형은</div>
        <div style={{ marginTop: 18, fontFamily: 'serif', fontSize: 86, fontWeight: 700, lineHeight: 1.12, letterSpacing: -2 }}>
          {`${type.name}형`}
        </div>
        <div style={{ marginTop: 16, fontSize: 34, color: '#574E45' }}>
          {type.typeName}
        </div>

        <div style={{ marginTop: 44, maxWidth: 880, fontSize: 24, lineHeight: 1.6, color: '#6F665E', fontFamily: 'serif' }}>
          {`“${type.quote}”`}
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 56,
            left: 76,
            right: 76,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #D8D0C2',
            paddingTop: 24,
          }}
        >
          <div style={{ fontSize: 21, color: '#29231F' }}>당신은 어떤 철학자일까요? 8가지 유형 중 찾아보기</div>
          <div style={{ fontSize: 21, color: accent }}>{type.era}</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
