import { forwardRef } from 'react'
import { Star, Quote } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { FOLLOWER_BAND_LABELS, type FollowerBand } from '@/types/database'

export interface ShareReviewCardProps {
  brandName: string
  ratingOverall: number
  experienceSummary: string
  reviewerFollowerBand: FollowerBand
  reviewerNiche: string[]
  wouldWorkAgain: 'yes' | 'no' | 'maybe'
}

/**
 * Off-screen share card sized exactly for Instagram Stories (1080x1920).
 * Rendered at full pixel dimensions so html2canvas-pro captures a print-ready image.
 *
 * IMPORTANT: All colors here use hex/rgb (NOT Tailwind utilities or oklch tokens) so
 * the canvas rasterization is consistent across browsers. Inline styles are explicit
 * pixel values - html2canvas needs concrete dimensions to render correctly.
 */
export const ShareReviewCard = forwardRef<HTMLDivElement, ShareReviewCardProps>(function ShareReviewCard(
  { brandName, ratingOverall, experienceSummary, reviewerFollowerBand, reviewerNiche, wouldWorkAgain },
  ref,
) {
  const niche = reviewerNiche?.[0] ?? 'Creator'
  const followerLabel = FOLLOWER_BAND_LABELS[reviewerFollowerBand] ?? reviewerFollowerBand
  const summary = (experienceSummary ?? '').length > 280
    ? `${experienceSummary.slice(0, 280).trim()}…`
    : experienceSummary

  // Score color (hex - not Tailwind tokens, so html2canvas-pro renders correctly)
  const scoreColor = ratingOverall >= 4 ? '#22C55E' : ratingOverall >= 3 ? '#F59E0B' : '#EF4444'
  const wouldWork =
    wouldWorkAgain === 'yes' ? { label: 'Would work again', bg: '#DCFCE7', fg: '#15803D' } :
    wouldWorkAgain === 'no' ? { label: 'Would NOT work again', bg: '#FEE2E2', fg: '#B91C1C' } :
    { label: 'Maybe again', bg: '#FEF3C7', fg: '#B45309' }

  return (
    <div
      ref={ref}
      style={{
        // 1080x1920 = Instagram Stories aspect ratio (9:16)
        width: '1080px',
        height: '1920px',
        background: 'linear-gradient(135deg, #FFF1F2 0%, #FCE7F3 35%, #EFF6FF 100%)',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
        color: '#0F172A',
        padding: '120px 100px',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
      }}
    >
      {/* Decorative bg blobs */}
      <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '500px', height: '500px', borderRadius: '50%', background: 'rgba(225, 29, 72, 0.08)', filter: 'blur(80px)' }} />
      <div style={{ position: 'absolute', bottom: '-150px', left: '-120px', width: '600px', height: '600px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.08)', filter: 'blur(100px)' }} />

      {/* Brand wordmark - Logo is already a pink square mark, no wrapper needed */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '80px', position: 'relative' }}>
        <Logo size={56} />
        <span style={{ fontSize: '34px', fontWeight: 700, letterSpacing: '-0.02em', color: '#0F172A' }}>VouchTribe</span>
      </div>

      {/* Headline */}
      <p style={{ fontSize: '36px', color: '#64748B', fontWeight: 500, marginBottom: '24px', position: 'relative' }}>I just reviewed</p>
      <h1 style={{ fontSize: '110px', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.03em', color: '#0F172A', marginBottom: '40px', position: 'relative' }}>
        {brandName}
      </h1>

      {/* Star rating row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '70px', position: 'relative' }}>
        <Star size={56} color={scoreColor} fill={scoreColor} />
        <span style={{ fontSize: '64px', fontWeight: 800, color: scoreColor }}>{ratingOverall.toFixed(1)}</span>
        <span style={{ fontSize: '32px', color: '#94A3B8', fontWeight: 500 }}>/ 5</span>
        <span style={{
          marginLeft: '20px',
          fontSize: '24px',
          fontWeight: 600,
          padding: '12px 24px',
          borderRadius: '999px',
          background: wouldWork.bg,
          color: wouldWork.fg,
        }}>
          {wouldWork.label}
        </span>
      </div>

      {/* Quote card */}
      <div style={{
        background: '#FFFFFF',
        borderRadius: '32px',
        padding: '56px 56px 48px',
        boxShadow: '0 20px 60px rgba(225, 29, 72, 0.12)',
        position: 'relative',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        marginBottom: '60px',
      }}>
        <Quote size={56} color="#FBCFE8" style={{ marginBottom: '24px' }} />
        <p style={{
          fontSize: '40px',
          lineHeight: 1.4,
          color: '#1E293B',
          fontStyle: 'italic',
          fontWeight: 500,
          margin: 0,
        }}>
          {summary || 'A real experience worth sharing.'}
        </p>
      </div>

      {/* Footer */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <p style={{ fontSize: '26px', color: '#64748B', fontWeight: 500, margin: 0 }}>
          Verified Creator &middot; {followerLabel} &middot; {niche}
        </p>
        <div style={{ height: '1px', background: 'rgba(15, 23, 42, 0.1)' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <p style={{ fontSize: '28px', color: '#0F172A', fontWeight: 700, margin: 0 }}>
            Read brand reviews on
          </p>
          <p style={{ fontSize: '32px', color: '#E11D48', fontWeight: 800, margin: 0 }}>
            vouchtribe.example.invalidm
          </p>
        </div>
      </div>
    </div>
  )
})
