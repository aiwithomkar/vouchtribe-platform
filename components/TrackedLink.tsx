'use client'

// Wrapper around next/link that fires a CTA click event before navigation.
// Use this from server components without converting them to client.
//
// Example:
//   <TrackedLink href="/apply" cta="join_creator" location="hero">
//     <Button size="lg">Join as a creator →</Button>
//   </TrackedLink>

import Link from 'next/link'
import { analytics } from '@/lib/analytics'
import type { ComponentProps } from 'react'

interface Props extends Omit<ComponentProps<typeof Link>, 'onClick'> {
  cta: string
  location: string
}

export function TrackedLink({ cta, location, children, ...rest }: Props) {
  return (
    <Link
      {...rest}
      onClick={() => analytics.ctaClicked(cta, location)}
    >
      {children}
    </Link>
  )
}
