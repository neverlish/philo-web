// lib/posthog/client.tsx
'use client'

import posthog from 'posthog-js'
import { PostHogProvider as PHProvider } from 'posthog-js/react'

if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    defaults: '2026-01-30',
    capture_pageview: 'history_change',
    before_send: event => {
      if (!event) return null
      // Same-document navigations can be observed before the hashchange handler.
      for (const key of ['$current_url', '$referrer', '$prev_pageview_url']) {
        const value = event.properties[key]
        if (typeof value === 'string' && value.includes('/practice/theseus')) {
          event.properties[key] = value.replace(/([?#&])vs=[^&#]*/g, '$1vs=redacted')
        }
      }
      return event
    },
  })
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  return <PHProvider client={posthog}>{children}</PHProvider>
}
