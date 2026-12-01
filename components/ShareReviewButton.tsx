'use client'

import { useRef, useState } from 'react'
import { Share2, Loader2, Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ShareReviewCard, type ShareReviewCardProps } from './ShareReviewCard'
import { analytics } from '@/lib/analytics'

interface Props extends ShareReviewCardProps {
  /** Slug used in the downloaded filename, e.g. "mamaearth" -> vouchtribe-mamaearth.png */
  brandSlug?: string
}

/**
 * Renders a "Share to Stories" button. On click:
 *   1. Mounts the ShareReviewCard off-screen (1080x1920 Instagram Stories format)
 *   2. Uses html2canvas-pro to rasterize the card into a PNG
 *   3. Triggers a browser download of the PNG
 *
 * The card MUST be in the DOM (not just JSX) for html2canvas to read it - that's why
 * we render it absolutely-positioned off-screen rather than only when capturing.
 *
 * NOTE: html2canvas-pro is dynamically imported so its ~150KB bundle only loads when
 * a user actually clicks share - this keeps the my-reviews page lean.
 */
export function ShareReviewButton({ brandSlug, ...cardProps }: Props) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'capturing' | 'done'>('idle')

  async function handleShare() {
    if (!cardRef.current) return
    // Track the click intent - fires whether or not the capture eventually
    // succeeds, since "started share flow" is the more useful signal.
    analytics.shareReviewClicked(cardProps.brandName)
    setState('capturing')

    try {
      // Dynamic import keeps the heavy dep out of initial bundle
      const html2canvas = (await import('html2canvas-pro')).default

      const canvas = await html2canvas(cardRef.current, {
        // Capture at native 1080x1920 - no upscaling needed
        scale: 1,
        backgroundColor: null,
        useCORS: true,
        logging: false,
      })

      const filename = `vouchtribe-${brandSlug ?? 'review'}-story.png`
      downloadCanvasAsPng(canvas, filename)

      setState('done')
      setTimeout(() => setState('idle'), 2000)
    } catch (err) {
      console.error('Share capture failed:', err)
      setState('idle')
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={handleShare} disabled={state === 'capturing'}>
        {state === 'capturing' ? (
          <><Loader2 size={14} className="mr-1 animate-spin" /> Generating…</>
        ) : state === 'done' ? (
          <><Check size={14} className="mr-1" /> Downloaded</>
        ) : (
          <><Share2 size={14} className="mr-1" /> Share to Stories</>
        )}
      </Button>

      {/* Off-screen render - stays mounted so html2canvas can read it instantly */}
      <div style={{ position: 'fixed', top: 0, left: '-99999px', pointerEvents: 'none', zIndex: -1 }}>
        <ShareReviewCard ref={cardRef} {...cardProps} />
      </div>
    </>
  )
}

/**
 * Download the canvas as a PNG file via a temporary blob URL.
 *
 * We use canvas.toBlob (not canvas.toDataURL) because a 1080x1920 PNG is ~2-4 MB -
 * toDataURL would create a base64 string ~33% larger and can crash mobile Safari
 * on big images. toBlob is async and more memory-efficient.
 *
 * The temporary <a> + click() trick is the standard browser-download idiom; we
 * revoke the object URL immediately after to free memory.
 */
function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, 'image/png')
}
