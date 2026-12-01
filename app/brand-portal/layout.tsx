import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BrandPortalSidebar } from '@/components/BrandPortalSidebar'

export default async function BrandLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')

  let brandSlug: string | null = null
  let brandName: string | null = null
  let showSidebar = true

  if (!isPlaceholder) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    // Admin always has access
    if (profile?.role === 'admin') {
      return (
        <div className="min-h-screen flex bg-background">
          <BrandPortalSidebar brandSlug={null} brandName={null} />
          <main className="flex-1 p-8 overflow-y-auto bg-stone-50">{children}</main>
        </div>
      )
    }

    // Check for approved claim (works for ANY role - brand_rep, member, full_member)
    const { data: approvedClaim } = await supabase
      .from('brand_claims')
      .select('brand_id')
      .eq('rep_email', user.email!)
      .eq('status', 'approved')
      .limit(1)
      .single()

    if (approvedClaim) {
      // Approved - get the brand slug for sidebar
      const { data: brand } = await supabase
        .from('brands')
        .select('slug, name')
        .eq('id', approvedClaim.brand_id)
        .single()

      brandSlug = brand?.slug ?? null
      brandName = brand?.name ?? null
    } else {
      // Check pending claim
      const { data: pendingClaim } = await supabase
        .from('brand_claims')
        .select('id')
        .eq('rep_email', user.email!)
        .eq('status', 'pending')
        .limit(1)
        .single()

      if (pendingClaim) {
        // Has pending claim - show pending page (no sidebar)
        showSidebar = false
      } else {
        // No claim at all - redirect to public claim page
        redirect('/claim-brand')
      }
    }
  }

  if (!showSidebar) {
    return (
      <div className="min-h-screen bg-stone-50">
        <main className="flex-1 p-8">{children}</main>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-background">
      <BrandPortalSidebar brandSlug={brandSlug} brandName={brandName} />
      <main className="flex-1 p-8 overflow-y-auto bg-stone-50">{children}</main>
    </div>
  )
}
