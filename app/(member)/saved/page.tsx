'use client'
import { BackLink } from "@/components/BackLink"

import { SAFE_BRAND_COLUMNS } from '@/lib/safe-columns'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { BrandCard } from '@/components/BrandCard'
import type { Brand } from '@/types/database'
import { Bookmark } from 'lucide-react'

export default function SavedBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)

  const { user } = useAuth()

  useEffect(() => {
    async function load() {
      if (!user) { setLoading(false); return }
      const supabase = createClient()

      const { data: savedEntries } = await supabase
        .from('saved_brands')
        .select('brand_id')
        .eq('member_id', user.id)

      const brandIds = savedEntries?.map(s => s.brand_id) ?? []
      if (brandIds.length === 0) { setLoading(false); return }

      const { data } = await supabase
        .from('brands')
        .select(SAFE_BRAND_COLUMNS)
        .in('id', brandIds)

      setBrands((data as unknown as Brand[]) ?? [])
      setLoading(false)
    }
    load()
  }, [user])

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading saved brands...</div>

  return (
    <div>
      <BackLink href="/dashboard" label="Back to dashboard" />
      <h1 className="text-2xl font-bold text-foreground mb-2">Saved Brands</h1>
      <p className="text-muted-foreground mb-8">Brands you&apos;ve bookmarked for later.</p>

      {brands.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Bookmark size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No saved brands yet</h3>
          <p className="text-sm text-muted-foreground">Tap the bookmark icon on any brand card to save it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {brands.map((brand) => (
            <BrandCard key={brand.id} brand={brand} />
          ))}
        </div>
      )}
    </div>
  )
}
