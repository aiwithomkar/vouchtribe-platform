import type { Metadata } from 'next'

// /brands/page.tsx is a client component, so we host the metadata here
// (layouts are server components by default).
export const metadata: Metadata = {
  title: { absolute: 'Browse Brand Reviews - VouchTribe' },
  description: 'Browse verified creator reviews for 500+ Indian brands. Check scores, red flags, payment timelines, and creative freedom before your next collab.',
  openGraph: {
    title: { absolute: 'Brand Directory - VouchTribe' },
    description: 'Verified creator reviews for Indian brands. Find trustworthy brands for your next collaboration.',
    url: 'https://vouchtribe.example.invalid/brands',
    siteName: 'VouchTribe',
  },
  alternates: { canonical: 'https://vouchtribe.example.invalid/brands' },
}

export default function BrandsLayout({ children }: { children: React.ReactNode }) {
  return children
}
