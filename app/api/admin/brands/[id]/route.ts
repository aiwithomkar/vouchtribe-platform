import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import { logAuditAction } from '@/lib/audit'
import type { Database } from '@/lib/database-generated'

type BrandUpdate = Database['public']['Tables']['brands']['Update']

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json()
  const adminClient = createAdminClient()

  // Toggle red flag
  if (body.action === 'toggle_flag') {
    const { data: brand } = await adminClient.from('brands').select('is_red_flagged').eq('id', id).single()
    const newFlag = !brand?.is_red_flagged
    await adminClient.from('brands').update({
      is_red_flagged: newFlag,
      red_flag_triggered_at: newFlag ? new Date().toISOString() : null,
    }).eq('id', id)
    await logAuditAction(user.id, newFlag ? 'brand_flagged' : 'brand_unflagged', 'brands', id)
    return NextResponse.json({ success: true })
  }

  // Toggle directory lock
  if (typeof body.is_directory_locked === 'boolean') {
    // Cast needed until database-generated.ts is re-synced post-migration 0013
    await adminClient
      .from('brands')
      .update({ is_directory_locked: body.is_directory_locked } as BrandUpdate)
      .eq('id', id)
    await logAuditAction(user.id, 'brand_lock_toggled', 'brands', id, { is_directory_locked: body.is_directory_locked })
    return NextResponse.json({ success: true })
  }

  // Edit brand details
  if (body.action === 'edit') {
    const updates: BrandUpdate = {}
    if (body.name) updates.name = body.name
    if (body.category !== undefined) updates.category = body.category
    if (body.website !== undefined) updates.website = body.website

    if (Object.keys(updates).length > 0) {
      await adminClient.from('brands').update(updates).eq('id', id)
      await logAuditAction(user.id, 'brand_edited', 'brands', id, updates)
    }
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}

/**
 * Delete a brand. Refuses if any reviews reference it - admins must merge
 * or reassign reviews first (via /admin/brands/merge) to keep review history
 * intact. The DB has FK constraints that would also block this, but failing
 * with a friendly count message is much better UX than a Postgres 23503.
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const adminClient = createAdminClient()

  // Block delete if any reviews exist for this brand. We use the count head
  // query against `reviews` directly (not `brands.total_reviews`) because
  // total_reviews is denormalized and could be stale by milliseconds.
  const { count: reviewCount } = await adminClient
    .from('reviews')
    .select('id', { count: 'exact', head: true })
    .eq('brand_id', id)

  if ((reviewCount ?? 0) > 0) {
    return NextResponse.json(
      { error: `Cannot delete brand with ${reviewCount} review${reviewCount === 1 ? '' : 's'}. Merge into another brand first.` },
      { status: 409 }
    )
  }

  // Snapshot name for audit log before delete (the row is about to vanish).
  const { data: brand } = await adminClient
    .from('brands')
    .select('name, slug')
    .eq('id', id)
    .single()

  const { error } = await adminClient.from('brands').delete().eq('id', id)
  if (error) {
    console.error('[admin/brands DELETE]', error)
    return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  await logAuditAction(user.id, 'brand_deleted', 'brands', id, brand ?? {})

  return NextResponse.json({ success: true })
}
