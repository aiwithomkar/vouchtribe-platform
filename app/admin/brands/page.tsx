'use client'

import { SAFE_BRAND_COLUMNS } from '@/lib/safe-columns'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { StarRating } from '@/components/StarRating'
import { RedFlagBadge } from '@/components/RedFlagBadge'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Search, ExternalLink, Flag, Merge, Download, Plus, X, Pencil, Trash2, Lock, Unlock } from 'lucide-react'
import Link from 'next/link'
import type { Brand } from '@/types/database'
// Shared canonical slug — same function the server enforces, so the admin
// preview can't drift from what gets stored.
import { slugify } from '@/lib/slug'

const BRAND_CATEGORIES = [
  'Beauty & Personal Care', 'Fashion', 'Food & Delivery', 'Electronics',
  'Grooming', 'Eyewear', 'Pet Care', 'Skincare', 'FMCG', 'Fintech',
  'Fitness', 'Travel', 'Education', 'Other',
]

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [search, setSearch] = useState('')
  const [flagFilter, setFlagFilter] = useState(false)
  const [loading, setLoading] = useState(true)

  // Modal state - handles both Add and Edit. mode=null means closed.
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formName, setFormName] = useState('')
  const [formSlug, setFormSlug] = useState('')
  const [formCategory, setFormCategory] = useState('')
  const [formWebsite, setFormWebsite] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Track whether the user manually edited the slug - once they have, stop
  // auto-deriving from the name (prevents wiping their manual edit).
  const [slugEdited, setSlugEdited] = useState(false)

  // Delete confirmation state
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState('')

  async function reload() {
    const supabase = createClient()
    const { data } = await supabase
      .from('brands')
      .select(SAFE_BRAND_COLUMNS)
      .order('total_reviews', { ascending: false })
      .limit(100)
    setBrands((data as unknown as Brand[]) ?? [])
  }

  useEffect(() => {
    reload().finally(() => setLoading(false))
  }, [])

  function openAddModal() {
    setModalMode('add')
    setEditingId(null)
    setFormName(''); setFormSlug(''); setFormCategory('')
    setFormWebsite(''); setFormDescription('')
    setFormError(''); setSlugEdited(false)
  }

  function openEditModal(b: Brand) {
    setModalMode('edit')
    setEditingId(b.id)
    setFormName(b.name)
    setFormSlug(b.slug)
    setFormCategory(b.category ?? '')
    setFormWebsite(b.website ?? '')
    setFormDescription((b as unknown as { description?: string }).description ?? '')
    setFormError('')
    setSlugEdited(true) // existing slug - don't overwrite from name
  }

  function closeModal() {
    setModalMode(null)
    setEditingId(null)
    setFormError('')
  }

  async function handleSubmit() {
    if (!formName.trim()) return
    setSubmitting(true)
    setFormError('')

    const payload = {
      name: formName.trim(),
      slug: formSlug || slugify(formName),
      category: formCategory || null,
      website: formWebsite || null,
      description: formDescription || null,
    }

    try {
      const url = modalMode === 'edit' && editingId
        ? `/api/admin/brands/${editingId}`
        : '/api/admin/brands'
      const method = modalMode === 'edit' ? 'PATCH' : 'POST'
      const body = modalMode === 'edit' ? { action: 'edit', ...payload } : payload

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? `Request failed (${res.status})`)
      }

      await reload()
      closeModal()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    setDeleteError('')
    try {
      const res = await fetch(`/api/admin/brands/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? `Delete failed (${res.status})`)
      }
      await reload()
      setDeletingId(null)
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  async function handleToggleLock(brandId: string, currentlyLocked: boolean) {
    const res = await fetch(`/api/admin/brands/${brandId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_directory_locked: !currentlyLocked }),
    })
    if (res.ok) {
      setBrands(brands.map(b =>
        b.id === brandId ? { ...b, is_directory_locked: !currentlyLocked } : b
      ))
    }
  }

  const filtered = brands.filter((b) => {
    if (search && !b.name.toLowerCase().includes(search.toLowerCase())) return false
    if (flagFilter && !b.is_red_flagged) return false
    return true
  })

  const redFlagCount = brands.filter((b) => b.is_red_flagged).length

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading brands...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Brands</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {brands.length} brands &middot; {redFlagCount} red flagged
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={openAddModal}>
            <Plus size={14} className="mr-1" /> Add Brand
          </Button>
          <a href="/api/admin/export?table=brands" download>
            <Button variant="outline" size="sm">
              <Download size={14} className="mr-1" /> Export CSV
            </Button>
          </a>
          <Link href="/admin/brands/merge">
            <Button variant="outline" size="sm">
              <Merge size={14} className="mr-1" /> Merge Brands
            </Button>
          </Link>
        </div>

      {/* Add/Edit Brand Modal - single component, mode prop drives behavior */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={closeModal}>
          <div className="bg-card rounded-xl border border-border p-6 w-full max-w-md mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">
                {modalMode === 'edit' ? 'Edit Brand' : 'Add Brand'}
              </h3>
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <Input
                label="Brand Name"
                value={formName}
                onChange={(e) => {
                  setFormName(e.target.value)
                  // Auto-derive slug only if user hasn't manually edited it
                  if (!slugEdited) setFormSlug(slugify(e.target.value))
                }}
                placeholder="Brand name"
                required
              />
              <Input
                label="Slug"
                value={formSlug}
                onChange={(e) => {
                  setFormSlug(e.target.value)
                  setSlugEdited(true)
                }}
                placeholder="brand-slug"
              />
              <Select
                label="Category"
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                options={BRAND_CATEGORIES.map(c => ({ value: c, label: c }))}
                placeholder="Select category"
              />
              <Input
                label="Website (optional)"
                value={formWebsite}
                onChange={(e) => setFormWebsite(e.target.value)}
                placeholder="https://..."
              />
              <div className="space-y-1">
                <label className="block text-sm font-medium text-foreground">Description (optional)</label>
                <textarea
                  className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Short description (max 200 chars)"
                  maxLength={200}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground text-right">{formDescription.length}/200</p>
              </div>
              {formError && (
                <p className="text-sm text-destructive">{formError}</p>
              )}
            </div>
            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={closeModal} className="flex-1">Cancel</Button>
              <Button size="sm" onClick={handleSubmit} disabled={!formName.trim() || submitting} className="flex-1">
                {submitting ? 'Saving...' : modalMode === 'edit' ? 'Save Changes' : 'Add Brand'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation. The actual delete refuses server-side if any
          reviews reference the brand, so the friendliest UX is letting admin
          click through and surfacing the server's count message inline. */}
      {deletingId && (() => {
        const b = brands.find(x => x.id === deletingId)
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setDeletingId(null)}>
            <div className="bg-card rounded-xl border border-border p-6 w-full max-w-sm mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
              <h3 className="font-semibold text-foreground mb-2">Delete brand?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {b ? <>Permanently delete <strong>{b.name}</strong>? This can&apos;t be undone.</> : 'This action cannot be undone.'}
              </p>
              {deleteError && (
                <p className="text-sm text-destructive mb-3">{deleteError}</p>
              )}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setDeletingId(null)} className="flex-1">Cancel</Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(deletingId)} className="flex-1">Delete</Button>
              </div>
            </div>
          </div>
        )
      })()}
      </div>

      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Search brands..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          onClick={() => setFlagFilter(!flagFilter)}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ${
            flagFilter ? 'bg-red-flag-bg border-red-flag text-red-flag' : 'border-border text-muted-foreground hover:border-red-flag/50'
          }`}
        >
          <Flag size={14} />
          Red Flags Only
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Brand</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Category</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reviews</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Rating</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{b.name}</span>
                    {b.is_red_flagged && <RedFlagBadge showLabel={false} />}
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{b.category}</td>
                <td className="px-4 py-3">{b.total_reviews}</td>
                <td className="px-4 py-3">
                  <StarRating value={b.avg_overall ?? 0} readonly size="sm" />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {b.is_claimed && <Badge variant="success">Claimed</Badge>}
                    {b.is_verified_responsive && <Badge variant="default">Responsive</Badge>}
                    {!b.is_claimed && <Badge variant="outline">Unclaimed</Badge>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {/* gap-2 (8px) between icon buttons satisfies Lighthouse's
                      touch-target spacing rule. The buttons themselves are
                      already 36px tall (h-9 from Button's sm size) so they
                      pass the 24×24 size bar individually. */}
                  <div className="flex items-center gap-2">
                    <Link href={`/brands/${b.slug}`}>
                      <Button variant="ghost" size="sm" title="View public profile">
                        <ExternalLink size={14} />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      title={b.is_directory_locked
                        ? 'Remove force-lock (brand unlocks normally based on reviews)'
                        : 'Force-lock brand (hidden from all non-admins regardless of reviews)'
                      }
                      onClick={() => handleToggleLock(b.id, b.is_directory_locked)}
                      className="h-8 w-8 p-0"
                    >
                      {b.is_directory_locked
                        ? <Lock size={14} className="text-amber-600" />
                        : <Unlock size={14} className="text-stone-400" />
                      }
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openEditModal(b)} title="Edit">
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setDeletingId(b.id); setDeleteError('') }}
                      title="Delete"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
