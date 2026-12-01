import { renderOG, ogSize, ogContentType } from '@/lib/og-template'

export const size = ogSize
export const contentType = ogContentType
export const alt = 'VouchTribe founding members'

export default function OGImage() {
  return renderOG({
    tag: 'FOUNDING MEMBERS',
    title: 'First 500 creators.',
    title2: 'Lifetime Pro.',
    subtitle: 'Profile badge. Early features. Full access. No subscription. Ever.',
    cta: 'Claim your spot ->',
    url: 'vouchtribe.example.invalid/founding-members',
  })
}
