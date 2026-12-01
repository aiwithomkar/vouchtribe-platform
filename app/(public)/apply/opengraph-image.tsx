import { renderOG, ogSize, ogContentType } from '@/lib/og-template'

export const size = ogSize
export const contentType = ogContentType
export const alt = 'Apply to join VouchTribe'

export default function OGImage() {
  return renderOG({
    tag: 'INVITE-ONLY',
    title: 'Apply to join',
    title2: 'VouchTribe.',
    subtitle: 'Anonymous brand-collab reviews by verified Indian creators. Apply for access.',
    cta: 'Apply now ->',
    url: 'vouchtribe.example.invalid/apply',
  })
}
