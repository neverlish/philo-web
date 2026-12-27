import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Dilemma } from './dilemma'
import { DILEMMAS } from '@/lib/dilemmas'

const track = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog/practice-events', () => ({ trackPractice: track }))
afterEach(() => { cleanup(); track.mockClear() })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

it('changes the follow-up on revision without exposing either choice in analytics', () => {
  render(<Dilemma />)
  click('지금 바로 듣고 싶어요')
  expect(screen.getByRole('heading')).toHaveTextContent('면접')
  click('이전으로')
  click('조금 뒤에 듣고 싶어요')
  expect(screen.getByRole('heading')).toHaveTextContent('계약금')
  click('지금 바로 듣고 싶어요')
  expect(screen.getByRole('heading')).toHaveTextContent('마음이 바뀌었네요')
  expect(track.mock.calls.filter(([event]) => event === 'dilemma_choice_clicked')).toEqual([
    ['dilemma_choice_clicked', { round: 1 }], ['dilemma_choice_clicked', { round: 1 }],
  ])
  expect(track.mock.calls.at(-1)).toEqual(['dilemma_round_completed', { round: 1 }])
})

it('compares each pair instead of scoring a personality, then starts a clean run', () => {
  render(<Dilemma />)
  DILEMMAS.forEach((scene, i) => {
    click(scene.options[i % 2])
    click(scene.options[0])
    click(i === 6 ? '내 선택 모아보기' : '다음 딜레마')
  })
  expect(screen.getAllByRole('listitem')).toHaveLength(7)
  expect(screen.getByText(/일곱 장면 중 3곳/)).toBeVisible()
  expect(track).toHaveBeenCalledWith('dilemma_completed')
  click('다시 선택해 보기')
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
  expect(screen.getByRole('heading')).toHaveTextContent('연인의 마음')
  expect(screen.queryByRole('button', { name: '이전으로' })).not.toBeInTheDocument()
})
