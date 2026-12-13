'use client'

import { useState } from 'react'
import { usePostHog } from 'posthog-js/react'
import { LoginModal } from './LoginModal'

export function LoginInviteButton() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const posthog = usePostHog()

  return (
    <>
      <button
        onClick={() => {
          posthog?.capture('login_invite_clicked', { source: 'profile_guest' })
          setIsModalOpen(true)
        }}
        className="w-full py-3 rounded-xl bg-foreground text-background text-sm font-medium transition-all active:scale-[0.98]"
      >
        로그인하기
      </button>
      <LoginModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  )
}
