'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Share2, Check } from 'lucide-react'

interface ShareButtonProps {
  url?: string
  text?: string
}

export function ShareButton({ url, text = 'Link copied!' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleShare() {
    const shareUrl = url || window.location.href
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button variant="outline" size="sm" onClick={handleShare}>
      {copied ? (
        <><Check size={14} className="mr-1 text-success" /> {text}</>
      ) : (
        <><Share2 size={14} className="mr-1" /> Share</>
      )}
    </Button>
  )
}
