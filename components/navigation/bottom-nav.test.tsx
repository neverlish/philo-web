import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { usePathname } from 'next/navigation'

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/'),
}))

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

vi.mock('posthog-js/react', () => ({ usePostHog: () => undefined }))

import { BottomNav } from './bottom-nav'

describe('BottomNav', () => {
  it('renders 4 navigation links', () => {
    render(<BottomNav />)
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(4)
  })

  it('marks home tab as active when pathname is /', () => {
    vi.mocked(usePathname).mockReturnValue('/')
    render(<BottomNav />)
    const homeLink = screen.getByRole('link', { name: '홈' })
    expect(homeLink).toHaveClass('text-primary')
  })

  it('marks explore tab as active when pathname is /explore', () => {
    vi.mocked(usePathname).mockReturnValue('/explore')
    render(<BottomNav />)
    const exploreLink = screen.getByRole('link', { name: '탐구' })
    expect(exploreLink).toHaveClass('text-primary')
  })

  it('marks explore tab as active on episode subpages', () => {
    vi.mocked(usePathname).mockReturnValue('/explore/plato')
    render(<BottomNav />)
    const exploreLink = screen.getByRole('link', { name: '탐구' })
    expect(exploreLink).toHaveClass('text-primary')
  })

  it('marks thoughts tab as active when pathname is /thoughts', () => {
    vi.mocked(usePathname).mockReturnValue('/thoughts')
    render(<BottomNav />)
    expect(screen.getByRole('link', { name: '생각의 흔적' })).toHaveClass('text-primary')
  })

  it('does not mark home active on subpages', () => {
    vi.mocked(usePathname).mockReturnValue('/thoughts')
    render(<BottomNav />)
    expect(screen.getByRole('link', { name: '홈' })).not.toHaveClass('text-primary')
  })

  it('marks profile tab as active when pathname is /profile', () => {
    vi.mocked(usePathname).mockReturnValue('/profile')
    render(<BottomNav />)
    const profileLink = screen.getByRole('link', { name: '프로필' })
    expect(profileLink).toHaveClass('text-primary')
  })

  it('inactive tabs do not have text-primary class', () => {
    vi.mocked(usePathname).mockReturnValue('/')
    render(<BottomNav />)
    const exploreLink = screen.getByRole('link', { name: '탐구' })
    expect(exploreLink).not.toHaveClass('text-primary')
  })

  it('every tab is reachable without login', () => {
    render(<BottomNav />)
    const hrefs = screen.getAllByRole('link').map(link => link.getAttribute('href'))
    expect(hrefs).toEqual(['/', '/explore', '/thoughts', '/profile'])
  })
})
