import { ImageResponse } from 'next/og'

export const alt = 'Brand collab review on VouchTribe'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

async function getBrandData(slug: string) {
  try {
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/brands?slug=eq.${encodeURIComponent(slug)}&select=name,category,description,avg_overall,avg_pay_timeline,avg_creative_freedom,avg_brief_clarity,avg_communication,total_reviews,would_work_again_pct&limit=1`
    const res = await fetch(url, {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
      },
      cache: 'no-store',
    })
    if (!res.ok) return null
    const rows = await res.json()
    return rows[0] ?? null
  } catch {
    return null
  }
}

function RatingRow({ label, value }: { label: string; value: number | null }) {
  const pct = value ? (value / 5) * 100 : 0
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: '#A3C4AF' }}>{label}</span>
        <span style={{ fontSize: '14px', fontWeight: 700, color: '#F8F4EB' }}>
          {value ? value.toFixed(1) : '-'}
        </span>
      </div>
      <div style={{ display: 'flex', height: '3px', background: 'rgba(163,196,175,0.2)', borderRadius: '2px' }}>
        <div style={{ display: 'flex', width: `${pct}%`, height: '3px', background: 'rgba(163,196,175,0.7)', borderRadius: '2px' }} />
      </div>
    </div>
  )
}

export default async function OGImage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const brand = await getBrandData(slug)

  const name = brand?.name ?? 'Brand Review'
  const category = brand?.category ?? ''
  const rating = brand?.avg_overall ? Number(brand.avg_overall) : null
  const reviewCount = brand?.total_reviews ?? 0
  const wouldWorkAgain = brand?.would_work_again_pct ? Math.round(Number(brand.would_work_again_pct)) : null
  const hasReviews = reviewCount > 0

  const nameFontSize = name.length > 24 ? 52 : name.length > 16 ? 64 : name.length > 10 ? 76 : 88

  return new ImageResponse(
    (
      <div style={{
        background: '#F8F4EB',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'sans-serif',
      }}>
        {/* Header — 56px */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: '#1F4F35',
          padding: '0 48px',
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
          padding: '32px 48px 24px',
          gap: '40px',
        }}>
          {/* Left column */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            gap: '20px',
          }}>
            {/* Category pill */}
            {category ? (
              <div style={{
                display: 'flex',
                background: 'rgba(31,79,53,0.1)',
                padding: '5px 12px',
                borderRadius: '4px',
                alignSelf: 'flex-start',
              }}>
                <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', color: '#1F4F35' }}>
                  {category.toUpperCase()}
                </span>
              </div>
            ) : null}

            {/* Brand name */}
            <span style={{
              fontSize: `${nameFontSize}px`,
              fontWeight: 700,
              color: '#1F4F35',
              lineHeight: '1.05',
            }}>
              {name}
            </span>

            {/* Description subtitle */}
            {brand?.description ? (
              <span style={{ fontSize: '16px', color: '#78716C', lineHeight: '1.5', maxWidth: '580px' }}>
                {String(brand.description).length > 80 ? String(brand.description).slice(0, 80) + '...' : String(brand.description)}
              </span>
            ) : null}

            {/* Divider */}
            <div style={{ display: 'flex', height: '1px', background: 'rgba(31,79,53,0.15)' }} />

            {/* Rating */}
            {hasReviews ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                  <span style={{ fontSize: '96px', fontWeight: 700, color: '#1F4F35', lineHeight: '1' }}>
                    {rating?.toFixed(1)}
                  </span>
                  <span style={{ fontSize: '32px', color: '#78716C' }}>/5</span>
                </div>
                <span style={{ fontSize: '15px', color: '#78716C', marginTop: '4px' }}>
                  {reviewCount} verified creator review{reviewCount !== 1 ? 's' : ''}
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '26px', color: '#78716C', fontStyle: 'italic' }}>
                  No reviews yet
                </span>
                <span style={{ fontSize: '16px', color: '#A8A29E' }}>
                  Be the first verified creator to review
                </span>
              </div>
            )}

            {/* CTA button */}
            <div style={{
              display: 'flex',
              background: '#1F4F35',
              padding: '10px 20px',
              borderRadius: '24px',
              alignSelf: 'flex-start',
              marginTop: '8px',
            }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#F8F4EB' }}>
                {hasReviews ? 'Read reviews ->' : 'Apply to review ->'}
              </span>
            </div>
          </div>

          {/* Right column — breakdown card */}
          {hasReviews ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              background: '#1F4F35',
              borderRadius: '14px',
              padding: '24px 28px',
              width: '320px',
              gap: '16px',
            }}>
              <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '3px', color: '#A3C4AF' }}>
                BREAKDOWN
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <RatingRow label="Pay timeline" value={brand?.avg_pay_timeline ?? null} />
                <RatingRow label="Creative freedom" value={brand?.avg_creative_freedom ?? null} />
                <RatingRow label="Brief clarity" value={brand?.avg_brief_clarity ?? null} />
                <RatingRow label="Communication" value={brand?.avg_communication ?? null} />
              </div>

              {wouldWorkAgain !== null && (
                <>
                  <div style={{ height: '1px', background: 'rgba(163,196,175,0.2)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: '#A3C4AF' }}>Would work again</span>
                    <div style={{
                      display: 'flex',
                      background: 'rgba(248,244,235,0.15)',
                      padding: '4px 12px',
                      borderRadius: '20px',
                    }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#F8F4EB' }}>
                        {wouldWorkAgain}% would work again
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer strip */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 48px',
          height: '40px',
          borderTop: '1px solid rgba(31,79,53,0.1)',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '13px', color: '#A8A29E' }}>
            vouchtribe.example.invalid/brands/{slug}
          </span>
        </div>
      </div>
    ),
    { ...size }
  )
}
