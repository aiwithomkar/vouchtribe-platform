import { renderOG, ogSize, ogContentType } from '@/lib/og-template'

export const size = ogSize
export const contentType = ogContentType
export const alt = 'VouchTribe for brands'

export default function OGImage() {
  return renderOG({
    tag: 'FOR BRANDS',
    title: 'Your reputation,',
    title2: "in creators' words.",
    subtitle: 'See what Indian creators say about working with your brand. Claim your profile.',
    cta: 'Claim your profile ->',
    url: 'vouchtribe.example.invalid/for-brands',
    inverted: true,
  })
}
