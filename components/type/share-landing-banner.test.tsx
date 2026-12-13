import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ShareLandingBanner } from './result-tracker'

const capture = vi.fn()
vi.mock('posthog-js/react', () => ({
  usePostHog: () => ({ capture }),
}))

describe('ShareLandingBanner', () => {
  afterEach(() => {
    cleanup()
    capture.mockClear()
    window.history.replaceState({}, '', '/type/result/epictetus')
  })

  it('utm_source=share로 도착하면 수신자 배너를 보여준다', async () => {
    window.history.replaceState({}, '', '/type/result/epictetus?utm_source=share&utm_medium=type_quiz')
    render(<ShareLandingBanner philosopherName="에픽테토스" />)
    expect(await screen.findByText('친구가 공유한 결과예요')).toBeInTheDocument()
    expect(screen.getByText(/에픽테토스형/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '나도 테스트하기' })).toHaveAttribute('href', '/type')
  })

  it('utm 파라미터가 없으면 렌더링하지 않는다', () => {
    const { container } = render(<ShareLandingBanner philosopherName="에픽테토스" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('CTA 클릭을 계측한다', async () => {
    window.history.replaceState({}, '', '/type/result/epictetus?utm_source=share')
    render(<ShareLandingBanner philosopherName="에픽테토스" />)
    fireEvent.click(await screen.findByRole('link', { name: '나도 테스트하기' }))
    expect(capture).toHaveBeenCalledWith('quiz_share_landing_cta_clicked', { philosopher_result: '에픽테토스' })
  })
})
