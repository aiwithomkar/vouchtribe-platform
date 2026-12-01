'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'
import {
  defaultLandingContent, defaultGuidelinesContent, defaultLegalContent,
  defaultSiteSettings, defaultAboutContent, defaultForBrandsContent, defaultFoundingContent,
  defaultHowItWorksContent,
  defaultApplyContent, defaultDashboardContent, defaultOnboardingChecklistContent,
  type LandingContent, type GuidelinesContent, type LegalContent,
  type SiteSettings, type AboutContent, type ForBrandsContent, type FoundingContent,
  type HowItWorksContent,
  type ApplyContent, type DashboardContent, type OnboardingChecklistContent,
} from '@/lib/content'
import { ImageUpload } from '@/components/ImageUpload'
import { Save, Plus, Trash2, Home, BookOpen, FileText, Shield, Scale, Info, Building2, Crown, HelpCircle, FilePlus, LayoutDashboard, ListChecks } from 'lucide-react'

type ActiveSection = 'landing' | 'about' | 'forBrands' | 'founding' | 'guidelines' | 'terms' | 'privacy' | 'grievance' | 'howItWorks' | 'apply' | 'dashboard' | 'onboardingChecklist'

// Maps a UI section to its site_content key. Most are 1:1; terms/privacy share
// 'legal', grievance maps to 'settings', and the camelCase keys map to snake_case.
function resolveSaveKey(section: ActiveSection): string {
  switch (section) {
    case 'terms':
    case 'privacy': return 'legal'
    case 'grievance': return 'settings'
    case 'howItWorks': return 'how_it_works'
    case 'onboardingChecklist': return 'onboarding_checklist'
    default: return section
  }
}

export default function ContentCMSPage() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('landing')
  const [tabSaving, setTabSaving] = useState<Record<string, boolean>>({})
  const [tabSaved, setTabSaved] = useState<Record<string, boolean>>({})
  const [tabEdited, setTabEdited] = useState<Record<string, string>>({})

  const [landing, setLanding] = useState<LandingContent>(defaultLandingContent)
  const [about, setAbout] = useState<AboutContent>(defaultAboutContent)
  const [forBrands, setForBrands] = useState<ForBrandsContent>(defaultForBrandsContent)
  const [founding, setFounding] = useState<FoundingContent>(defaultFoundingContent)
  const [guidelines, setGuidelines] = useState<GuidelinesContent>(defaultGuidelinesContent)
  const [legal, setLegal] = useState<LegalContent>(defaultLegalContent)
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings)
  const [howItWorks, setHowItWorks] = useState<HowItWorksContent>(defaultHowItWorksContent)
  const [apply, setApply] = useState<ApplyContent>(defaultApplyContent)
  const [dashboard, setDashboard] = useState<DashboardContent>(defaultDashboardContent)
  const [onboardingChecklist, setOnboardingChecklist] = useState<OnboardingChecklistContent>(defaultOnboardingChecklistContent)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/content')
        if (res.ok) {
          const data = await res.json()
          if (data.landing) setLanding({ ...defaultLandingContent, ...data.landing })
          if (data.about) setAbout({ ...defaultAboutContent, ...data.about })
          if (data.forBrands) setForBrands({ ...defaultForBrandsContent, ...data.forBrands })
          if (data.founding) setFounding({ ...defaultFoundingContent, ...data.founding })
          if (data.guidelines) setGuidelines({ ...defaultGuidelinesContent, ...data.guidelines })
          if (data.legal) setLegal({ ...defaultLegalContent, ...data.legal })
          if (data.settings) setSettings({ ...defaultSiteSettings, ...data.settings })
          if (data.how_it_works) setHowItWorks({ ...defaultHowItWorksContent, ...data.how_it_works })
          if (data.apply) setApply({ ...defaultApplyContent, ...data.apply })
          if (data.dashboard) setDashboard({ ...defaultDashboardContent, ...data.dashboard })
          if (data.onboarding_checklist) setOnboardingChecklist({ ...defaultOnboardingChecklistContent, ...data.onboarding_checklist })
        }
      } catch { /* defaults */ }
    }
    load()
  }, [])

  async function saveTab(key: string, value: unknown) {
    setTabSaving(p => ({ ...p, [key]: true }))
    await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [key]: value }),
    })
    setTabSaving(p => ({ ...p, [key]: false }))
    setTabSaved(p => ({ ...p, [key]: true }))
    setTabEdited(p => ({ ...p, [key]: new Date().toISOString() }))
    setTimeout(() => setTabSaved(p => ({ ...p, [key]: false })), 2000)
  }

  function handleSave() {
    const map: Record<string, unknown> = { landing, about, forBrands, founding, guidelines, legal, settings, howItWorks, apply, dashboard, onboardingChecklist }
    saveTab(resolveSaveKey(activeSection), map[activeSection])
  }

  const saveKey = resolveSaveKey(activeSection)

  const sections: { key: ActiveSection; label: string; icon: typeof Home }[] = [
    { key: 'landing', label: 'Homepage', icon: Home },
    { key: 'about', label: 'About', icon: Info },
    { key: 'forBrands', label: 'For Brands', icon: Building2 },
    { key: 'founding', label: 'Founding Members', icon: Crown },
    { key: 'guidelines', label: 'Guidelines', icon: BookOpen },
    { key: 'terms', label: 'Terms', icon: FileText },
    { key: 'privacy', label: 'Privacy', icon: Shield },
    { key: 'grievance', label: 'Grievance', icon: Scale },
    { key: 'howItWorks', label: 'How It Works', icon: HelpCircle },
    { key: 'apply', label: 'Apply Form', icon: FilePlus },
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'onboardingChecklist', label: 'Onboarding Checklist', icon: ListChecks },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Content Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Edit page content. Saved per section to Supabase.</p>
      </div>

      <div className="flex gap-6">
        <div className="w-48 shrink-0 space-y-1">
          {sections.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setActiveSection(key)}
              className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-left transition-colors cursor-pointer ${activeSection === key ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted'}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
            <p className="text-xs text-muted-foreground">
              {tabEdited[saveKey] && `Last saved: ${new Date(tabEdited[saveKey]).toLocaleString('en-IN')}`}
            </p>
            <div className="flex items-center gap-3">
              {tabSaved[saveKey] && <Badge variant="success">Saved!</Badge>}
              <Button size="sm" onClick={handleSave} disabled={tabSaving[saveKey]}>
                <Save size={14} className="mr-1" />
                {tabSaving[saveKey] ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            {activeSection === 'landing' && <LandingEditor content={landing} onChange={setLanding} />}
            {activeSection === 'about' && <AboutEditor content={about} onChange={setAbout} />}
            {activeSection === 'forBrands' && <ForBrandsEditor content={forBrands} onChange={setForBrands} />}
            {activeSection === 'founding' && <FoundingEditor content={founding} onChange={setFounding} />}
            {activeSection === 'guidelines' && <GuidelinesEditor content={guidelines} onChange={setGuidelines} />}
            {activeSection === 'terms' && <LegalEditor title="Terms of Service" content={legal.terms_content} onChange={(v) => setLegal({ ...legal, terms_content: v })} />}
            {activeSection === 'privacy' && <LegalEditor title="Privacy Policy" content={legal.privacy_content} onChange={(v) => setLegal({ ...legal, privacy_content: v })} />}
            {activeSection === 'grievance' && <GrievanceEditor settings={settings} onChange={setSettings} />}
            {activeSection === 'howItWorks' && <HowItWorksEditor content={howItWorks} onChange={setHowItWorks} />}
            {activeSection === 'apply' && <ApplyEditor content={apply} onChange={setApply} />}
            {activeSection === 'dashboard' && <DashboardEditor content={dashboard} onChange={setDashboard} />}
            {activeSection === 'onboardingChecklist' && <OnboardingChecklistEditor content={onboardingChecklist} onChange={setOnboardingChecklist} />}
          </div>
        </div>
      </div>
    </div>
  )
}

function LandingEditor({ content, onChange }: { content: LandingContent; onChange: (c: LandingContent) => void }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Homepage</h2>
      <ImageUpload
        label="Hero Image (optional)"
        value={content.hero_image_url}
        onChange={(url) => onChange({ ...content, hero_image_url: url })}
      />
      <Textarea label="Hero Headline" value={content.hero_title_line1} onChange={(e) => onChange({ ...content, hero_title_line1: e.target.value })} rows={2} />
      <Textarea label="Hero Subheadline" value={content.hero_subtitle} onChange={(e) => onChange({ ...content, hero_subtitle: e.target.value })} rows={3} />
      <div className="border-t pt-6">
        <h3 className="text-sm font-semibold mb-3">How It Works Steps</h3>
        {content.how_it_works.map((step, i) => (
          <div key={i} className="flex gap-3 mb-4 p-3 rounded-lg bg-muted/50">
            <span className="text-sm font-bold text-primary mt-2">{step.step}</span>
            <div className="flex-1 space-y-2">
              <Input value={step.title} onChange={(e) => { const u = [...content.how_it_works]; u[i] = { ...step, title: e.target.value }; onChange({ ...content, how_it_works: u }) }} />
              <Textarea value={step.description} onChange={(e) => { const u = [...content.how_it_works]; u[i] = { ...step, description: e.target.value }; onChange({ ...content, how_it_works: u }) }} rows={2} />
            </div>
          </div>
        ))}
      </div>
      <div className="border-t pt-6">
        <Input label="CTA Title" value={content.cta_title} onChange={(e) => onChange({ ...content, cta_title: e.target.value })} />
        <Textarea label="CTA Subtitle" value={content.cta_subtitle} onChange={(e) => onChange({ ...content, cta_subtitle: e.target.value })} rows={2} className="mt-3" />
      </div>
    </div>
  )
}

function AboutEditor({ content, onChange }: { content: AboutContent; onChange: (c: AboutContent) => void }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">About Page</h2>
      <Textarea label="Origin Story" value={content.origin_story} onChange={(e) => onChange({ ...content, origin_story: e.target.value })} rows={8} />
      <Input label="Mission" value={content.mission} onChange={(e) => onChange({ ...content, mission: e.target.value })} />
      <Textarea label="Team Description" value={content.team_description} onChange={(e) => onChange({ ...content, team_description: e.target.value })} rows={4} />
    </div>
  )
}

function ForBrandsEditor({ content, onChange }: { content: ForBrandsContent; onChange: (c: ForBrandsContent) => void }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">For Brands Page</h2>
      <Input label="Headline" value={content.headline} onChange={(e) => onChange({ ...content, headline: e.target.value })} />
      <Textarea label="Intro" value={content.intro} onChange={(e) => onChange({ ...content, intro: e.target.value })} rows={4} />
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Benefits</h3>
          <Button variant="outline" size="sm" onClick={() => onChange({ ...content, benefits: [...content.benefits, { title: '', description: '' }] })}><Plus size={14} className="mr-1" /> Add</Button>
        </div>
        {content.benefits.map((b, i) => (
          <div key={i} className="flex gap-3 mb-3 p-3 rounded-lg bg-muted/50">
            <div className="flex-1 space-y-2">
              <Input value={b.title} onChange={(e) => { const u = [...content.benefits]; u[i] = { ...b, title: e.target.value }; onChange({ ...content, benefits: u }) }} />
              <Textarea value={b.description} onChange={(e) => { const u = [...content.benefits]; u[i] = { ...b, description: e.target.value }; onChange({ ...content, benefits: u }) }} rows={2} />
            </div>
            <button onClick={() => onChange({ ...content, benefits: content.benefits.filter((_, idx) => idx !== i) })} className="text-muted-foreground hover:text-destructive mt-2"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">FAQ</h3>
          <Button variant="outline" size="sm" onClick={() => onChange({ ...content, faq: [...content.faq, { question: '', answer: '' }] })}><Plus size={14} className="mr-1" /> Add</Button>
        </div>
        {content.faq.map((f, i) => (
          <div key={i} className="flex gap-3 mb-3 p-3 rounded-lg bg-muted/50">
            <div className="flex-1 space-y-2">
              <Input value={f.question} onChange={(e) => { const u = [...content.faq]; u[i] = { ...f, question: e.target.value }; onChange({ ...content, faq: u }) }} placeholder="Question" />
              <Textarea value={f.answer} onChange={(e) => { const u = [...content.faq]; u[i] = { ...f, answer: e.target.value }; onChange({ ...content, faq: u }) }} rows={2} placeholder="Answer" />
            </div>
            <button onClick={() => onChange({ ...content, faq: content.faq.filter((_, idx) => idx !== i) })} className="text-muted-foreground hover:text-destructive mt-2"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="border-t pt-6">
        <h3 className="text-sm font-semibold mb-3">Improvement Section (pink highlight)</h3>
        <Input label="Title" value={content.improvement_section.title} onChange={(e) => onChange({ ...content, improvement_section: { ...content.improvement_section, title: e.target.value } })} />
        <Textarea label="Intro" value={content.improvement_section.intro} onChange={(e) => onChange({ ...content, improvement_section: { ...content.improvement_section, intro: e.target.value } })} rows={3} className="mt-3" />
        <Textarea label="Explanation" value={content.improvement_section.explanation} onChange={(e) => onChange({ ...content, improvement_section: { ...content.improvement_section, explanation: e.target.value } })} rows={3} className="mt-3" />
        <div className="mt-3 space-y-2">
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Bullet Points</label>
          {content.improvement_section.bullets.map((b, i) => (
            <Input key={i} value={b} onChange={(e) => { const u = [...content.improvement_section.bullets]; u[i] = e.target.value; onChange({ ...content, improvement_section: { ...content.improvement_section, bullets: u } }) }} />
          ))}
        </div>
        <Textarea label="Outro" value={content.improvement_section.outro} onChange={(e) => onChange({ ...content, improvement_section: { ...content.improvement_section, outro: e.target.value } })} rows={2} className="mt-3" />
        <Textarea label="Closing (italic)" value={content.improvement_section.closing} onChange={(e) => onChange({ ...content, improvement_section: { ...content.improvement_section, closing: e.target.value } })} rows={2} className="mt-3" />
      </div>

      <Input label="CTA Text" value={content.cta_text} onChange={(e) => onChange({ ...content, cta_text: e.target.value })} />
    </div>
  )
}

function FoundingEditor({ content, onChange }: { content: FoundingContent; onChange: (c: FoundingContent) => void }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Founding Members</h2>
      <Input label="Title" value={content.title} onChange={(e) => onChange({ ...content, title: e.target.value })} />
      <Textarea label="Description" value={content.description} onChange={(e) => onChange({ ...content, description: e.target.value })} rows={4} />
      <div className="border-t pt-6">
        <h3 className="text-sm font-semibold mb-3">Perks</h3>
        {content.perks.map((p, i) => (
          <div key={i} className="flex gap-3 mb-3 p-3 rounded-lg bg-muted/50">
            <div className="flex-1 space-y-2">
              <Input value={p.title} onChange={(e) => { const u = [...content.perks]; u[i] = { ...p, title: e.target.value }; onChange({ ...content, perks: u }) }} />
              <Input value={p.description} onChange={(e) => { const u = [...content.perks]; u[i] = { ...p, description: e.target.value }; onChange({ ...content, perks: u }) }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function GuidelinesEditor({ content, onChange }: { content: GuidelinesContent; onChange: (c: GuidelinesContent) => void }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Guidelines</h2>
      <Textarea label="Introduction" value={content.intro} onChange={(e) => onChange({ ...content, intro: e.target.value })} rows={3} />
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Good Review Items</h3>
          <Button variant="outline" size="sm" onClick={() => onChange({ ...content, good_review_items: [...content.good_review_items, { title: '', description: '' }] })}><Plus size={14} className="mr-1" /> Add</Button>
        </div>
        {content.good_review_items.map((item, i) => (
          <div key={i} className="flex gap-3 mb-3 p-3 rounded-lg bg-muted/50">
            <div className="flex-1 space-y-2">
              <Input value={item.title} onChange={(e) => { const u = [...content.good_review_items]; u[i] = { ...item, title: e.target.value }; onChange({ ...content, good_review_items: u }) }} />
              <Textarea value={item.description} onChange={(e) => { const u = [...content.good_review_items]; u[i] = { ...item, description: e.target.value }; onChange({ ...content, good_review_items: u }) }} rows={2} />
            </div>
            <button onClick={() => onChange({ ...content, good_review_items: content.good_review_items.filter((_, idx) => idx !== i) })} className="text-muted-foreground hover:text-destructive mt-2"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Not Allowed</h3>
          <Button variant="outline" size="sm" onClick={() => onChange({ ...content, not_allowed_items: [...content.not_allowed_items, ''] })}><Plus size={14} className="mr-1" /> Add</Button>
        </div>
        {content.not_allowed_items.map((item, i) => (
          <div key={i} className="flex gap-3 mb-2">
            <Input value={item} onChange={(e) => { const u = [...content.not_allowed_items]; u[i] = e.target.value; onChange({ ...content, not_allowed_items: u }) }} className="flex-1" />
            <button onClick={() => onChange({ ...content, not_allowed_items: content.not_allowed_items.filter((_, idx) => idx !== i) })} className="text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <Textarea label="Anonymity Text" value={content.anonymity_text} onChange={(e) => onChange({ ...content, anonymity_text: e.target.value })} rows={2} />
      <Textarea label="Dispute Text" value={content.dispute_text} onChange={(e) => onChange({ ...content, dispute_text: e.target.value })} rows={2} />
    </div>
  )
}

function LegalEditor({ title, content, onChange }: { title: string; content: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <Textarea value={content} onChange={(e) => onChange(e.target.value)} rows={20} className="font-mono text-sm" />
    </div>
  )
}

function GrievanceEditor({ settings, onChange }: { settings: SiteSettings; onChange: (s: SiteSettings) => void }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Grievance Officer</h2>
      <ImageUpload
        label="Platform Logo"
        value={settings.logo_url}
        onChange={(url) => onChange({ ...settings, logo_url: url })}
      />
      <Input label="Officer Name" value={settings.grievance_officer_name} onChange={(e) => onChange({ ...settings, grievance_officer_name: e.target.value })} />
      <Input label="Officer Email" value={settings.grievance_officer_email} onChange={(e) => onChange({ ...settings, grievance_officer_email: e.target.value })} />
    </div>
  )
}

function HowItWorksEditor({ content, onChange }: { content: HowItWorksContent; onChange: (c: HowItWorksContent) => void }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">How It Works Page</h2>
      <Input label="Page Title" value={content.page_title} onChange={(e) => onChange({ ...content, page_title: e.target.value })} />
      <Input label="Page Subtitle" value={content.page_subtitle} onChange={(e) => onChange({ ...content, page_subtitle: e.target.value })} />
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Q&amp;A Sections</h3>
          <Button variant="outline" size="sm" onClick={() => onChange({ ...content, qa: [...content.qa, { q: '', a: '' }] })}>
            <Plus size={14} className="mr-1" /> Add
          </Button>
        </div>
        {content.qa.map((item, i) => (
          <div key={i} className="flex gap-3 mb-4 p-3 rounded-lg bg-muted/50">
            <div className="flex-1 space-y-2">
              <Input
                value={item.q}
                onChange={(e) => { const u = [...content.qa]; u[i] = { ...item, q: e.target.value }; onChange({ ...content, qa: u }) }}
                placeholder="Question"
              />
              <Textarea
                value={item.a}
                onChange={(e) => { const u = [...content.qa]; u[i] = { ...item, a: e.target.value }; onChange({ ...content, qa: u }) }}
                rows={3}
                placeholder="Answer"
              />
            </div>
            <button
              onClick={() => onChange({ ...content, qa: content.qa.filter((_, idx) => idx !== i) })}
              className="text-muted-foreground hover:text-destructive mt-2"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">CTA Block</h3>
        <Input label="CTA Title" value={content.cta_title} onChange={(e) => onChange({ ...content, cta_title: e.target.value })} />
        <Textarea label="CTA Subtitle" value={content.cta_subtitle} onChange={(e) => onChange({ ...content, cta_subtitle: e.target.value })} rows={2} />
      </div>
    </div>
  )
}

function ApplyEditor({ content, onChange }: { content: ApplyContent; onChange: (c: ApplyContent) => void }) {
  const set = (patch: Partial<ApplyContent>) => onChange({ ...content, ...patch })
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Apply Form</h2>
      <Input label="Page Title" value={content.page_title} onChange={(e) => set({ page_title: e.target.value })} />
      <Textarea label="Page Subtitle" value={content.page_subtitle} onChange={(e) => set({ page_subtitle: e.target.value })} rows={2} />

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Field labels &amp; placeholders</h3>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Full Name label" value={content.full_name_label} onChange={(e) => set({ full_name_label: e.target.value })} />
          <Input label="Full Name placeholder" value={content.full_name_placeholder} onChange={(e) => set({ full_name_placeholder: e.target.value })} />
          <Input label="Email label" value={content.email_label} onChange={(e) => set({ email_label: e.target.value })} />
          <Input label="Email placeholder" value={content.email_placeholder} onChange={(e) => set({ email_placeholder: e.target.value })} />
          <Input label="Platform label" value={content.platform_label} onChange={(e) => set({ platform_label: e.target.value })} />
          <Input label="Platform placeholder" value={content.platform_placeholder} onChange={(e) => set({ platform_placeholder: e.target.value })} />
          <Input label="Instagram Handle label" value={content.instagram_handle_label} onChange={(e) => set({ instagram_handle_label: e.target.value })} />
          <Input label="Instagram Handle placeholder" value={content.instagram_handle_placeholder} onChange={(e) => set({ instagram_handle_placeholder: e.target.value })} />
          <Input label="YouTube Channel label" value={content.youtube_channel_label} onChange={(e) => set({ youtube_channel_label: e.target.value })} />
          <Input label="YouTube Channel placeholder" value={content.youtube_channel_placeholder} onChange={(e) => set({ youtube_channel_placeholder: e.target.value })} />
          <Input label="Follower band placeholder" value={content.follower_band_placeholder} onChange={(e) => set({ follower_band_placeholder: e.target.value })} />
          <Input label="Why join label" value={content.why_join_label} onChange={(e) => set({ why_join_label: e.target.value })} />
          <Input label="Why join placeholder" value={content.why_join_placeholder} onChange={(e) => set({ why_join_placeholder: e.target.value })} />
          <Input label="Submit button" value={content.submit_button} onChange={(e) => set({ submit_button: e.target.value })} />
        </div>
      </div>

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Platform option labels</h3>
        <p className="text-xs text-muted-foreground">Display text only — the underlying values (instagram/youtube/both) are fixed and not editable.</p>
        <div className="grid grid-cols-3 gap-3">
          <Input label="Instagram" value={content.platform_option_instagram} onChange={(e) => set({ platform_option_instagram: e.target.value })} />
          <Input label="YouTube" value={content.platform_option_youtube} onChange={(e) => set({ platform_option_youtube: e.target.value })} />
          <Input label="Both" value={content.platform_option_both} onChange={(e) => set({ platform_option_both: e.target.value })} />
        </div>
      </div>

      <div className="border-t pt-6">
        <Textarea label="Instagram verification note" value={content.instagram_verification_note} onChange={(e) => set({ instagram_verification_note: e.target.value })} rows={3} />
      </div>

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Confirmation screen</h3>
        <Input label="Heading" value={content.confirmation_heading} onChange={(e) => set({ confirmation_heading: e.target.value })} />
        <Input label="Next-steps heading" value={content.confirmation_next_heading} onChange={(e) => set({ confirmation_next_heading: e.target.value })} />
        <Input label="Step 1" value={content.confirmation_step1} onChange={(e) => set({ confirmation_step1: e.target.value })} />
        <Input label="Step 2" value={content.confirmation_step2} onChange={(e) => set({ confirmation_step2: e.target.value })} />
        <Input label="Step 3" value={content.confirmation_step3} onChange={(e) => set({ confirmation_step3: e.target.value })} />
        <p className="text-xs text-muted-foreground">The support email shown here comes from the <strong>Grievance</strong> tab (support address) — edit it there.</p>
      </div>
    </div>
  )
}

function DashboardEditor({ content, onChange }: { content: DashboardContent; onChange: (c: DashboardContent) => void }) {
  const set = (patch: Partial<DashboardContent>) => onChange({ ...content, ...patch })
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Creator Dashboard</h2>
      <p className="text-xs text-muted-foreground">Static card and link copy only. Names, review counts, and unlock-progress messages are generated in code and not editable here.</p>

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Primary cards</h3>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Write a Review — title" value={content.write_review_title} onChange={(e) => set({ write_review_title: e.target.value })} />
          <Input label="Write a Review — subtitle" value={content.write_review_subtitle} onChange={(e) => set({ write_review_subtitle: e.target.value })} />
          <Input label="Browse Brands — title" value={content.browse_brands_title} onChange={(e) => set({ browse_brands_title: e.target.value })} />
          <Input label="Browse Brands — subtitle" value={content.browse_brands_subtitle} onChange={(e) => set({ browse_brands_subtitle: e.target.value })} />
        </div>
      </div>

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Secondary cards</h3>
        <div className="grid grid-cols-2 gap-3">
          <Input label="My Reviews — title" value={content.my_reviews_title} onChange={(e) => set({ my_reviews_title: e.target.value })} />
          <Input label="Active Collabs — title" value={content.active_collabs_title} onChange={(e) => set({ active_collabs_title: e.target.value })} />
          <Input label="Active Collabs — subtitle" value={content.active_collabs_subtitle} onChange={(e) => set({ active_collabs_subtitle: e.target.value })} />
          <Input label="Rate Benchmarks — title" value={content.rate_benchmarks_title} onChange={(e) => set({ rate_benchmarks_title: e.target.value })} />
          <Input label="Rate Benchmarks — subtitle" value={content.rate_benchmarks_subtitle} onChange={(e) => set({ rate_benchmarks_subtitle: e.target.value })} />
          <Input label="Saved Brands — title" value={content.saved_brands_title} onChange={(e) => set({ saved_brands_title: e.target.value })} />
          <Input label="Saved Brands — subtitle" value={content.saved_brands_subtitle} onChange={(e) => set({ saved_brands_subtitle: e.target.value })} />
        </div>
      </div>

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Utility links &amp; states</h3>
        <div className="grid grid-cols-3 gap-3">
          <Input label="Notifications link" value={content.nav_notifications} onChange={(e) => set({ nav_notifications: e.target.value })} />
          <Input label="Creator Directory link" value={content.nav_creator_directory} onChange={(e) => set({ nav_creator_directory: e.target.value })} />
          <Input label="Settings link" value={content.nav_settings} onChange={(e) => set({ nav_settings: e.target.value })} />
        </div>
        <Textarea label="Empty state" value={content.empty_state} onChange={(e) => set({ empty_state: e.target.value })} rows={2} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Celebration title" value={content.celebration_title} onChange={(e) => set({ celebration_title: e.target.value })} />
          <Input label="Celebration subtitle" value={content.celebration_subtitle} onChange={(e) => set({ celebration_subtitle: e.target.value })} />
        </div>
        <Input label="Founding member badge" value={content.founding_member_badge} onChange={(e) => set({ founding_member_badge: e.target.value })} />
      </div>
    </div>
  )
}

function OnboardingChecklistEditor({ content, onChange }: { content: OnboardingChecklistContent; onChange: (c: OnboardingChecklistContent) => void }) {
  const set = (patch: Partial<OnboardingChecklistContent>) => onChange({ ...content, ...patch })
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Onboarding Checklist</h2>
      <Input label="Heading" value={content.heading} onChange={(e) => set({ heading: e.target.value })} />

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Step: Get verified</h3>
        <Input label="Title" value={content.verify_title} onChange={(e) => set({ verify_title: e.target.value })} />
        <Textarea label="Description" value={content.verify_description} onChange={(e) => set({ verify_description: e.target.value })} rows={2} />
      </div>

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Step: Write reviews</h3>
        <p className="text-xs text-muted-foreground">Use <code className="bg-muted px-1 rounded font-mono">{'{count}'}</code> where the review threshold should appear. The (X/Y) progress is added automatically.</p>
        <Input label="Title" value={content.reviews_title} onChange={(e) => set({ reviews_title: e.target.value })} />
        <Textarea label="Description" value={content.reviews_description} onChange={(e) => set({ reviews_description: e.target.value })} rows={2} />
      </div>

      <div className="border-t pt-6 space-y-3">
        <h3 className="text-sm font-semibold">Step: Explore brands</h3>
        <Input label="Title" value={content.browse_title} onChange={(e) => set({ browse_title: e.target.value })} />
        <Textarea label="Description" value={content.browse_description} onChange={(e) => set({ browse_description: e.target.value })} rows={2} />
      </div>
    </div>
  )
}
