import { renderOG, ogSize, ogContentType } from '@/lib/og-template'

export const size = ogSize
export const contentType = ogContentType
export const alt = 'VouchTribe - Verified creator reviews for Indian brands'

export default function OGImage() {
  return renderOG({
    tag: 'INDIA NO.1 PLATFORM',
    title: 'Know the brand',
    title2: 'before you say yes.',
    subtitle: 'Anonymous brand-collab reviews by verified Indian creators. Invite-only.',
    cta: 'Apply at vouchtribe.example.invalid ->',
    url: 'vouchtribe.example.invalid',
  })
}
