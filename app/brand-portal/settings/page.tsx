'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { BackLink } from '@/components/BackLink'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { ImageUpload } from '@/components/ImageUpload'
import { Badge } from '@/components/ui/Badge'
import { Save, Lock } from 'lucide-react'

export default function BrandSettingsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [brandId, setBrandId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [website, setWebsite] = useState('')
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [description, setDescription] = useState('')
  const [contactEmail, setContactEmail] = useState('')

  useEffect(() => {
    async function load() {
      if (!user) return
      const supabase = createClient()
      const { data: brand } = await supabase
        .from('brands')
        .select('id, name, category, website, logo_url, description, contact_email')
        .eq('claimed_by', user.id)
        .single()

      if (brand) {
        setBrandId(brand.id)
        setName(brand.name)
        setCategory(brand.category ?? '')
        setWebsite(brand.website ?? '')
        setLogoUrl(brand.logo_url)
        setDescription(brand.description ?? '')
        setContactEmail(brand.contact_email ?? '')
      }
      setLoading(false)
    }
    load()
  }, [user])

  async function handleSave() {
    if (!brandId) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('brands').update({
      category: category || null,
      website: website || null,
      logo_url: logoUrl,
      description: description || null,
      contact_email: contactEmail || null,
    }).eq('id', brandId)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading settings...</div>
  if (!brandId) return <div className="text-center py-12 text-muted-foreground">No brand found.</div>

  return (
    <div className="max-w-lg animate-fade-up">
      <BackLink href="/brand-portal/dashboard" label="Back to dashboard" />

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Brand Settings</h1>
        <div className="flex items-center gap-3">
          {saved && <Badge variant="success">Saved!</Badge>}
          <Button size="sm" onClick={handleSave} disabled={saving}>
            <Save size={14} className="mr-1" />
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Brand name - read only */}
        <div className="space-y-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">Brand Name</label>
          <div className="flex items-center gap-2 h-12 px-4 rounded-xl border border-border bg-muted text-sm text-muted-foreground">
            <Lock size={14} />
            {name}
          </div>
          <p className="text-xs text-muted-foreground">Contact admin to change your brand name.</p>
        </div>

        <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Beauty & Personal Care" />
        <Input label="Website" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://brand.example.invalid" />

        <ImageUpload label="Brand Logo" value={logoUrl} onChange={setLogoUrl} />

        <Textarea
          label="Brand Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell creators about your brand (shown on your public profile)"
          maxLength={500}
          rows={4}
        />
        <p className="text-xs text-muted-foreground -mt-4">{description.length}/500</p>

        <Input label="Contact Email for Creators" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="collabs@brand.example.invalid" />
        <p className="text-xs text-muted-foreground -mt-4">Shown publicly so creators know who to reach.</p>
      </div>

      {/* Team members placeholder */}
      <div className="mt-12 rounded-2xl border border-border bg-muted p-6 text-center">
        <p className="text-sm text-muted-foreground">Coming soon: Add team members to help manage your brand profile.</p>
      </div>
    </div>
  )
}
