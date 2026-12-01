import type { Metadata } from 'next'

// /apply/page.tsx is a client component, so we host the metadata here.
export const metadata: Metadata = {
  title: { absolute: 'Apply to Join VouchTribe' },
  description: "Apply to become a verified creator on VouchTribe. Share honest brand collab experiences with India's creator tribe. 100% anonymous reviews.",
  openGraph: {
    title: { absolute: 'Apply to VouchTribe' },
    description: "Join India's creator tribe. Share honest brand reviews, discover rate benchmarks, and find trustworthy collabs.",
    url: 'https://vouchtribe.example.invalid/apply',
    siteName: 'VouchTribe',
  },
  alternates: { canonical: 'https://vouchtribe.example.invalid/apply' },
}

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children
}
