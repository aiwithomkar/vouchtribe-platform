import { renderOG, ogSize, ogContentType } from '@/lib/og-template'

export const size = ogSize
export const contentType = ogContentType
export const alt = 'Brand directory on VouchTribe'

export default function OGImage() {
  return renderOG({
    tag: 'BRAND DIRECTORY',
    title: 'Every brand.',
    title2: 'Real reviews.',
    subtitle: 'Beauty, fashion, food, tech, fintech and more. See what creators really think.',
    cta: 'Browse brands ->',
    url: 'vouchtribe.example.invalid/brands',
  })
}
