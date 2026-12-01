import { ImageResponse } from 'next/og'

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

interface OGConfig {
  tag: string
  title: string
  title2?: string
  subtitle: string
  cta: string
  url: string
  inverted?: boolean
}

export function renderOG(config: OGConfig) {
  const { tag, title, title2, subtitle, cta, url, inverted = false } = config

  const bg = inverted ? '#1F4F35' : '#F8F4EB'
  const headerBg = inverted ? 'rgba(0,0,0,0.2)' : '#1F4F35'
  const tagBg = inverted ? 'rgba(248,244,235,0.15)' : 'rgba(31,79,53,0.1)'
  const tagColor = inverted ? '#F8F4EB' : '#1F4F35'
  const headlineColor = inverted ? '#F8F4EB' : '#1F4F35'
  const headline2Color = inverted ? '#A3C4AF' : '#1F4F35'
  const subtitleColor = inverted ? '#A3C4AF' : '#78716C'
  const dividerColor = inverted ? 'rgba(248,244,235,0.15)' : 'rgba(31,79,53,0.15)'
  const ctaBg = inverted ? '#F8F4EB' : '#1F4F35'
  const ctaColor = inverted ? '#1F4F35' : '#F8F4EB'
  const footerBorder = inverted ? 'rgba(248,244,235,0.1)' : 'rgba(31,79,53,0.1)'
  const urlColor = inverted ? '#A3C4AF' : '#A8A29E'

  return new ImageResponse(
    (
      <div style={{
        background: bg,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'sans-serif',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: headerBg,
          padding: '0 72px',
          height: '56px',
          gap: '14px',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '16px', fontWeight: 700, letterSpacing: '4px', color: '#F8F4EB' }}>
            VOUCHTRIBE
          </span>
          <div style={{ width: '1px', height: '16px', background: '#A3C4AF', opacity: 0.5 }} />
          <span style={{ fontSize: '13px', color: '#A3C4AF' }}>Verified creator reviews</span>
        </div>

        {/* Main content */}
        <div style={{
          display: 'flex',
          flex: 1,
          flexDirection: 'column',
          padding: '48px 72px 32px',
          gap: '20px',
        }}>
          {/* Tag pill */}
          <div style={{
            display: 'flex',
            background: tagBg,
            padding: '6px 14px',
            borderRadius: '4px',
            alignSelf: 'flex-start',
          }}>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', color: tagColor }}>
              {tag}
            </span>
          </div>

          {/* Headline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0px' }}>
            <span style={{ fontSize: '72px', fontWeight: 700, color: headlineColor, lineHeight: '1.05' }}>
              {title}
            </span>
            {title2 ? (
              <span style={{ fontSize: '72px', fontWeight: 700, color: headline2Color, lineHeight: '1.05' }}>
                {title2}
              </span>
            ) : null}
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', height: '1px', background: dividerColor, maxWidth: '600px' }} />

          {/* Subtitle */}
          <span style={{ fontSize: '20px', color: subtitleColor, lineHeight: '1.5', maxWidth: '700px' }}>
            {subtitle}
          </span>

          {/* CTA */}
          <div style={{
            display: 'flex',
            background: ctaBg,
            padding: '12px 24px',
            borderRadius: '28px',
            alignSelf: 'flex-start',
            marginTop: '8px',
          }}>
            <span style={{ fontSize: '15px', fontWeight: 700, color: ctaColor }}>
              {cta}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 72px',
          height: '44px',
          borderTop: `1px solid ${footerBorder}`,
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '13px', color: urlColor }}>{url}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
