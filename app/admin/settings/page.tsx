'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { defaultSiteSettings, type SiteSettings } from '@/lib/content'
import { DEFAULT_APPROVAL_SETTINGS, type ApprovalRule, type ApprovalSettings } from '@/lib/auto-approve'
// Inline defaults to avoid importing server-only modules
type PlatformSettings = { reviews_for_full_access: number; founding_member_threshold: number; review_edit_window_days: number }
const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = { reviews_for_full_access: 3, founding_member_threshold: 500, review_edit_window_days: 30 }

type FreemiumSettings = {
  freemium_enabled: boolean
  brand_free_features: Record<string, boolean | number>
  creator_free_features: Record<string, boolean>
  founding_members_bypass: boolean
  brand_upgrade_message: string; brand_upgrade_cta: string; brand_upgrade_url: string
  creator_upgrade_message: string; creator_upgrade_cta: string; creator_upgrade_url: string
}
const DEFAULT_FREEMIUM: FreemiumSettings = {
  freemium_enabled: false,
  brand_free_features: { overall_score: true, total_reviews_count: true, would_work_again_pct: true, recent_reviews_preview: 2, brand_response: false, analytics: false, detailed_scores: false, review_search_filter: false, export_data: false, dispute_reviews: false, improvement_badge: true },
  creator_free_features: { browse_brands: true, view_brand_detail: true, view_reviews: true, submit_reviews: true, rate_benchmarks: false, benchmark_pdf_export: false, collab_discovery: false, creator_directory: false, saved_brands: true, notifications: true, red_flag_alerts: false },
  founding_members_bypass: true,
  brand_upgrade_message: 'Upgrade to VouchTribe Brand Pro to unlock full review access, analytics, and dispute tools.',
  brand_upgrade_cta: 'Upgrade to Pro', brand_upgrade_url: '',
  creator_upgrade_message: 'Go Pro to unlock rate benchmarks, collab discovery, and creator directory.',
  creator_upgrade_cta: 'Go Pro', creator_upgrade_url: '',
}

import { NICHE_OPTIONS } from '@/types/database'
import { Save, Plus, Trash2, Sparkles } from 'lucide-react'

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings)
  const [brandCategories, setBrandCategories] = useState([
    'Beauty & Personal Care', 'Fashion', 'Food & Delivery', 'Electronics',
    'Grooming', 'Eyewear', 'Pet Care', 'Beauty & Skincare', 'Beauty & Fashion',
  ])
  const [newCategory, setNewCategory] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Platform settings (access control)
  const [platform, setPlatform] = useState<PlatformSettings>({ ...DEFAULT_PLATFORM_SETTINGS })

  // Freemium settings
  const [freemium, setFreemium] = useState<FreemiumSettings>({ ...DEFAULT_FREEMIUM })
  const [freemiumTab, setFreemiumTab] = useState<'creator' | 'brand'>('creator')

  // Review approval settings
  const [approval, setApproval] = useState<ApprovalSettings>(DEFAULT_APPROVAL_SETTINGS)
  const [approvalSaving, setApprovalSaving] = useState(false)
  const [approvalSaved, setApprovalSaved] = useState(false)


  useEffect(() => {
    async function loadAll() {
      try {
        const res = await fetch('/api/admin/content')
        if (res.ok) {
          const data = await res.json()
          if (data.review_approval_settings) {
            setApproval({ ...DEFAULT_APPROVAL_SETTINGS, ...data.review_approval_settings })
          }
          if (data.platform_settings) {
            setPlatform({ ...DEFAULT_PLATFORM_SETTINGS, ...data.platform_settings })
          }
          if (data.freemium_settings) {
            const saved = data.freemium_settings
            setFreemium({
              ...DEFAULT_FREEMIUM,
              ...saved,
              brand_free_features: { ...DEFAULT_FREEMIUM.brand_free_features, ...(saved.brand_free_features ?? {}) },
              creator_free_features: { ...DEFAULT_FREEMIUM.creator_free_features, ...(saved.creator_free_features ?? {}) },
            })
          }
        }
      } catch { /* defaults */ }
    }
    loadAll()
  }, [])

  async function saveApproval() {
    setApprovalSaving(true)
    await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_approval_settings: approval }),
    })
    setApprovalSaving(false)
    setApprovalSaved(true)
    setTimeout(() => setApprovalSaved(false), 2000)
  }

  async function handleSave() {
    setSaving(true)
    try {
      await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform_settings: platform, freemium_settings: freemium }),
      })
    } catch { /* ignore */ }
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const RULE_TYPES = [
    { value: 'text_length', label: 'Text length' },
    { value: 'ai_moderation', label: 'AI moderation flags' },
    { value: 'creator_review_count', label: 'Creator approved review count' },
    { value: 'blocklist', label: 'Blocklist words' },
    { value: 'follower_band', label: 'Follower band' },
    { value: 'collab_type', label: 'Collab type' },
    { value: 'overall_rating', label: 'Overall rating' },
    { value: 'niche', label: 'Niche' },
  ]

  const OPERATORS: Record<string, { value: string; label: string }[]> = {
    text_length: [{ value: 'greater_than', label: 'greater than' }, { value: 'less_than', label: 'less than' }],
    ai_moderation: [{ value: 'equals', label: 'equals' }],
    creator_review_count: [{ value: 'greater_than', label: 'greater than' }, { value: 'less_than', label: 'less than' }],
    blocklist: [{ value: 'does_not_contain', label: 'does not contain' }, { value: 'contains', label: 'contains' }],
    follower_band: [{ value: 'is_one_of', label: 'is one of' }, { value: 'equals', label: 'equals' }],
    collab_type: [{ value: 'equals', label: 'equals' }],
    overall_rating: [{ value: 'greater_than', label: 'greater than' }, { value: 'less_than', label: 'less than' }],
    niche: [{ value: 'is_one_of', label: 'is one of' }],
  }

  function addRule() {
    setApproval({
      ...approval,
      rules: [...approval.rules, { id: `r${Date.now()}`, type: 'text_length', operator: 'greater_than', value: 100, enabled: true }],
    })
  }

  function updateRule(id: string, updates: Partial<ApprovalRule>) {
    setApproval({
      ...approval,
      rules: approval.rules.map(r => r.id === id ? { ...r, ...updates } : r),
    })
  }

  function removeRule(id: string) {
    setApproval({ ...approval, rules: approval.rules.filter(r => r.id !== id) })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Platform Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure platform-wide settings.</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && <Badge variant="success">Saved!</Badge>}
          <Button onClick={handleSave} disabled={saving}>
            <Save size={16} className="mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="space-y-8">
        {/* General */}
        <div className="rounded-xl border border-border bg-white p-6 space-y-4">
          <h2 className="text-lg font-semibold">General</h2>
          <Input
            label="Site Name"
            value={settings.site_name}
            onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
          />
          <Input
            label="Site Description"
            value={settings.site_description}
            onChange={(e) => setSettings({ ...settings, site_description: e.target.value })}
          />
          <Input
            label="Support Email"
            value={settings.support_email}
            onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
          />
        </div>

        {/* Brand Categories */}
        <div className="rounded-xl border border-border bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Brand Categories</h2>
          <p className="text-sm text-muted-foreground mb-4">
            These categories appear when brands are created or claimed.
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            {brandCategories.map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm">
                {cat}
                <button
                  onClick={() => setBrandCategories(brandCategories.filter((c) => c !== cat))}
                  className="text-muted-foreground hover:text-destructive ml-1"
                >
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
              className="flex-1"
            />
            <Button
              variant="outline"
              onClick={() => {
                if (newCategory.trim() && !brandCategories.includes(newCategory.trim())) {
                  setBrandCategories([...brandCategories, newCategory.trim()])
                  setNewCategory('')
                }
              }}
            >
              <Plus size={16} className="mr-1" /> Add
            </Button>
          </div>
        </div>

        {/* Niche Options */}
        <div className="rounded-xl border border-border bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Niche Options</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Current niches available during sign-up and reviews. Editing these requires a code update for now - full CMS control coming in v2.
          </p>
          <div className="flex flex-wrap gap-2">
            {NICHE_OPTIONS.map((niche) => (
              <Badge key={niche} variant="outline">{niche}</Badge>
            ))}
          </div>
        </div>

        {/* Access Control */}
        <div className="rounded-xl border border-border bg-white p-6 space-y-4">
          <h2 className="text-lg font-semibold">Access Control</h2>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">Reviews required for full access</p>
              <p className="text-xs text-muted-foreground">Number of reviews a member must submit to unlock full access</p>
            </div>
            <Input
              type="number"
              value={platform.reviews_for_full_access}
              onChange={(e) => setPlatform({ ...platform, reviews_for_full_access: Number(e.target.value) || 1 })}
              className="w-20 text-center"
              min={1}
              max={10}
            />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">Founding member threshold</p>
              <p className="text-xs text-muted-foreground">First N verified users get founding member badge</p>
            </div>
            <Input
              type="number"
              value={platform.founding_member_threshold}
              onChange={(e) => setPlatform({ ...platform, founding_member_threshold: Number(e.target.value) || 100 })}
              className="w-20 text-center"
              min={10}
            />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">Review edit window</p>
              <p className="text-xs text-muted-foreground">Days after submission during which reviews can be edited</p>
            </div>
            <Input
              type="number"
              value={platform.review_edit_window_days}
              onChange={(e) => setPlatform({ ...platform, review_edit_window_days: Number(e.target.value) || 7 })}
              className="w-20 text-center"
              min={1}
              max={365}
            />
          </div>
        </div>

        {/* Review Approval */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Review Approval</h2>
            <div className="flex items-center gap-3">
              {approvalSaved && <Badge variant="success">Saved!</Badge>}
              <Button size="sm" onClick={saveApproval} disabled={approvalSaving}>
                <Save size={14} className="mr-1" /> {approvalSaving ? 'Saving...' : 'Save Rules'}
              </Button>
            </div>
          </div>

          {/* Master toggle */}
          <label className="flex items-center justify-between py-3 border-b border-border cursor-pointer">
            <div>
              <p className="text-sm font-medium text-foreground">Auto-approve reviews</p>
              <p className="text-xs text-muted-foreground">
                {approval.auto_approve_enabled
                  ? 'Reviews that pass all rules go live instantly'
                  : 'All reviews go to the review queue for manual approval'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={approval.auto_approve_enabled}
              onChange={(e) => setApproval({ ...approval, auto_approve_enabled: e.target.checked })}
              className="accent-primary h-5 w-5"
            />
          </label>

          {approval.auto_approve_enabled && (
            <div className="space-y-4">
              {/* Logic toggle */}
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">Reviews must pass:</span>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" checked={approval.rule_logic === 'AND'} onChange={() => setApproval({ ...approval, rule_logic: 'AND' })} className="accent-primary" />
                  <span className="text-sm">ALL rules</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" checked={approval.rule_logic === 'OR'} onChange={() => setApproval({ ...approval, rule_logic: 'OR' })} className="accent-primary" />
                  <span className="text-sm">ANY rule</span>
                </label>
              </div>

              {/* Rules list */}
              <div className="space-y-3">
                {approval.rules.map((rule) => (
                  <div key={rule.id} className={`flex items-start gap-3 p-3 rounded-lg ${rule.enabled ? 'bg-muted/50' : 'bg-muted/20 opacity-60'}`}>
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={(e) => updateRule(rule.id, { enabled: e.target.checked })}
                      className="accent-primary mt-2"
                    />
                    <div className="flex-1 grid grid-cols-3 gap-2">
                      <Select
                        value={rule.type}
                        onChange={(e) => updateRule(rule.id, { type: e.target.value, operator: OPERATORS[e.target.value]?.[0]?.value ?? '' })}
                        options={RULE_TYPES}
                        className="text-xs"
                      />
                      <Select
                        value={rule.operator}
                        onChange={(e) => updateRule(rule.id, { operator: e.target.value })}
                        options={OPERATORS[rule.type] ?? []}
                        className="text-xs"
                      />
                      {rule.type === 'blocklist' ? (
                        <input
                          className="h-10 px-2 text-xs rounded border border-border bg-card"
                          value={String(rule.value)}
                          onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                          placeholder="word1,word2,word3"
                        />
                      ) : rule.type === 'ai_moderation' ? (
                        <Select
                          value={String(rule.value)}
                          onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                          options={[{ value: 'none', label: 'none (no flags)' }, { value: 'any', label: 'any (has flags)' }]}
                          className="text-xs"
                        />
                      ) : (
                        <input
                          className="h-10 px-2 text-xs rounded border border-border bg-card"
                          type={['text_length', 'creator_review_count', 'overall_rating'].includes(rule.type) ? 'number' : 'text'}
                          value={String(rule.value)}
                          onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                          placeholder="Value"
                        />
                      )}
                    </div>
                    <button onClick={() => removeRule(rule.id)} className="text-muted-foreground hover:text-destructive mt-2">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <Button variant="outline" size="sm" onClick={addRule}>
                <Plus size={14} className="mr-1" /> Add Rule
              </Button>

              {/* Preview */}
              <div className="rounded-lg bg-primary-tint p-4">
                <p className="text-xs font-medium text-primary mb-1">
                  Auto-approve is {approval.auto_approve_enabled ? 'ON' : 'OFF'}.
                  {approval.auto_approve_enabled && ` Reviews must pass ${approval.rule_logic === 'AND' ? 'ALL' : 'ANY'} of these ${approval.rules.filter(r => r.enabled).length} rules:`}
                </p>
                {approval.auto_approve_enabled && (
                  <ul className="text-xs text-foreground-body space-y-0.5 mt-1">
                    {approval.rules.filter(r => r.enabled).map((rule) => (
                      <li key={rule.id}>• {RULE_TYPES.find(t => t.value === rule.type)?.label ?? rule.type} {rule.operator.replace(/_/g, ' ')} {String(rule.value)}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ═══ FREEMIUM CONTROLS ═══ */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={20} className="text-primary" />
              <h2 className="text-lg font-semibold">Freemium Controls</h2>
            </div>
          </div>

          {/* Master toggle */}
          <label className="flex items-center justify-between py-3 border-b border-border cursor-pointer">
            <div>
              <p className="text-sm font-medium text-foreground">Enable freemium gates</p>
              <p className="text-xs text-muted-foreground">
                {freemium.freemium_enabled ? 'Some features require Pro upgrade' : 'All features are free for all users'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={freemium.freemium_enabled}
              onChange={(e) => setFreemium({ ...freemium, freemium_enabled: e.target.checked })}
              className="accent-primary h-5 w-5"
            />
          </label>

          {!freemium.freemium_enabled && (
            <div className="rounded-lg bg-green-50 border border-green-100 p-3 text-sm text-green-700">
              All features are currently free for all users.
            </div>
          )}

          {freemium.freemium_enabled && (
            <>
              {/* Tabs */}
              <div className="flex gap-1 border-b border-border">
                <button onClick={() => setFreemiumTab('creator')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors cursor-pointer ${freemiumTab === 'creator' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                  Creator Features
                </button>
                <button onClick={() => setFreemiumTab('brand')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors cursor-pointer ${freemiumTab === 'brand' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                  Brand Portal
                </button>
              </div>

              {freemiumTab === 'creator' && (
                <div className="space-y-2">
                  {Object.entries({
                    browse_brands: 'Browse brands',
                    view_brand_detail: 'View brand detail',
                    view_reviews: 'View reviews',
                    submit_reviews: 'Submit reviews',
                    rate_benchmarks: 'Rate benchmarks',
                    benchmark_pdf_export: 'Benchmark PDF export',
                    collab_discovery: 'Collab discovery',
                    creator_directory: 'Creator directory',
                    saved_brands: 'Saved brands',
                    notifications: 'Notifications',
                    red_flag_alerts: 'Red flag email alerts',
                  }).map(([key, label]) => (
                    <label key={key} className="flex items-center justify-between py-1.5 cursor-pointer">
                      <span className="text-sm">{label}</span>
                      {key === 'submit_reviews' ? (
                        <span className="text-xs text-muted-foreground">Always free</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className={`text-xs ${freemium.creator_free_features[key] ? 'text-green-600' : 'text-amber-600'}`}>
                            {freemium.creator_free_features[key] ? 'Free' : 'Pro'}
                          </span>
                          <input
                            type="checkbox"
                            checked={freemium.creator_free_features[key] as boolean}
                            onChange={(e) => setFreemium({
                              ...freemium,
                              creator_free_features: { ...freemium.creator_free_features, [key]: e.target.checked },
                            })}
                            className="accent-primary"
                          />
                        </div>
                      )}
                    </label>
                  ))}
                </div>
              )}

              {freemiumTab === 'brand' && (
                <div className="space-y-2">
                  {Object.entries({
                    overall_score: 'Overall score',
                    total_reviews_count: 'Review count',
                    would_work_again_pct: 'Would work again %',
                    brand_response: 'Respond to reviews',
                    analytics: 'Analytics page',
                    detailed_scores: 'Detailed score breakdown',
                    review_search_filter: 'Search & filter reviews',
                    export_data: 'Export data',
                    dispute_reviews: 'Dispute reviews',
                    improvement_badge: 'Improvement badge',
                  }).map(([key, label]) => (
                    <label key={key} className="flex items-center justify-between py-1.5 cursor-pointer">
                      <span className="text-sm">{label}</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${freemium.brand_free_features[key] ? 'text-green-600' : 'text-amber-600'}`}>
                          {freemium.brand_free_features[key] ? 'Free' : 'Pro'}
                        </span>
                        <input
                          type="checkbox"
                          checked={freemium.brand_free_features[key] as boolean}
                          onChange={(e) => setFreemium({
                            ...freemium,
                            brand_free_features: { ...freemium.brand_free_features, [key]: e.target.checked },
                          })}
                          className="accent-primary"
                        />
                      </div>
                    </label>
                  ))}
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-sm">Review preview count</span>
                    <Input
                      type="number"
                      value={freemium.brand_free_features.recent_reviews_preview as number}
                      onChange={(e) => setFreemium({
                        ...freemium,
                        brand_free_features: { ...freemium.brand_free_features, recent_reviews_preview: Number(e.target.value) || 0 },
                      })}
                      className="w-16 text-center"
                      min={0}
                      max={10}
                    />
                  </div>
                </div>
              )}

              {/* Bypass + messaging */}
              <div className="border-t border-border pt-4 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm font-medium">Founding members bypass all creator gates</span>
                  <input
                    type="checkbox"
                    checked={freemium.founding_members_bypass}
                    onChange={(e) => setFreemium({ ...freemium, founding_members_bypass: e.target.checked })}
                    className="accent-primary h-4 w-4"
                  />
                </label>
                <Input label="Creator upgrade message" value={freemium.creator_upgrade_message} onChange={(e) => setFreemium({ ...freemium, creator_upgrade_message: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Creator CTA text" value={freemium.creator_upgrade_cta} onChange={(e) => setFreemium({ ...freemium, creator_upgrade_cta: e.target.value })} />
                  <Input label="Creator CTA URL" value={freemium.creator_upgrade_url} onChange={(e) => setFreemium({ ...freemium, creator_upgrade_url: e.target.value })} placeholder="Leave empty = Coming Soon" />
                </div>
                <Input label="Brand upgrade message" value={freemium.brand_upgrade_message} onChange={(e) => setFreemium({ ...freemium, brand_upgrade_message: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Brand CTA text" value={freemium.brand_upgrade_cta} onChange={(e) => setFreemium({ ...freemium, brand_upgrade_cta: e.target.value })} />
                  <Input label="Brand CTA URL" value={freemium.brand_upgrade_url} onChange={(e) => setFreemium({ ...freemium, brand_upgrade_url: e.target.value })} placeholder="Leave empty = Coming Soon" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
