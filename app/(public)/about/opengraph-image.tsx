import { renderOG, ogSize, ogContentType } from '@/lib/og-template'

export const size = ogSize
export const contentType = ogContentType
export const alt = 'About VouchTribe'

export default function OGImage() {
  return renderOG({
    tag: 'OUR STORY',
    title: 'Built by creators,',
    title2: 'for creators.',
    subtitle: 'We built the thing we wished existed before every collab we ever said yes to.',
    cta: 'Read our story ->',
    url: 'vouchtribe.example.invalid/about',
  })
}
