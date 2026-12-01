'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Bookmark } from 'lucide-react'

interface BookmarkButtonProps {
  brandId: string
}

export function BookmarkButton({ brandId }: BookmarkButtonProps) {
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    try {
      const res = await fetch('/api/saved-brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand_id: brandId }),
      })
      if (res.ok) {
        const data = await res.json()
        setSaved(data.saved)
      }
    } catch { /* ignore for non-authenticated */ }
    setLoading(false)
  }

  return (
    <Button variant="outline" size="sm" onClick={toggle} disabled={loading}>
      <Bookmark size={14} className={`mr-1 ${saved ? 'fill-primary text-primary' : ''}`} />
      {saved ? 'Saved' : 'Save'}
    </Button>
  )
}
