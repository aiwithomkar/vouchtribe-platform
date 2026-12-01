import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const table = request.nextUrl.searchParams.get('table')
  const adminClient = createAdminClient()

  let data: Record<string, unknown>[] = []
  let filename = 'export.csv'

  if (table === 'brands') {
    const { data: rows } = await adminClient.from('brands').select('name, slug, category, total_reviews, avg_overall, is_red_flagged, is_claimed, created_at').order('total_reviews', { ascending: false })
    data = (rows ?? []) as Record<string, unknown>[]
    filename = 'brands-export.csv'
  } else if (table === 'members') {
    const { data: rows } = await adminClient.from('profiles').select('instagram_handle, platform, niche, follower_band, city, role, review_count, is_founding_member, is_active, created_at').order('created_at', { ascending: false })
    data = (rows ?? []) as Record<string, unknown>[]
    filename = 'members-export.csv'
  } else if (table === 'reviews') {
    const { data: rows } = await adminClient.from('reviews').select('brand_id, collab_type, collab_platform, rate_band, rating_overall, would_work_again, created_at, is_removed').order('created_at', { ascending: false })
    data = (rows ?? []) as Record<string, unknown>[]
    filename = 'reviews-export.csv'
  } else {
    return NextResponse.json({ error: 'Invalid table. Use: brands, members, or reviews' }, { status: 400 })
  }

  if (data.length === 0) {
    return NextResponse.json({ error: 'No data to export' }, { status: 404 })
  }

  // Convert to CSV
  const headers = Object.keys(data[0])
  const csvRows = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const val = row[h]
      const str = Array.isArray(val) ? val.join('; ') : String(val ?? '')
      return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str
    }).join(','))
  ]

  return new Response(csvRows.join('\n'), {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}
