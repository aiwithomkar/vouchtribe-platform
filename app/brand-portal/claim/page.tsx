'use client'

import { useState, useCallback } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { CheckCircle, Search, Building2 } from 'lucide-react'

interface BrandResult {
  id: string
  name: string
  slug: string
  category: string | null
}

export default function ClaimBrandPage() {
  const [step, setStep] = useState<'search' | 'form' | 'success'>('search')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<BrandResult[]>([])
  const [selectedBrand, setSelectedBrand] = useState<BrandResult | null>(null)
  const [newBrandName, setNewBrandName] = useState('')
  const [repName, setRepName] = useState('')
  const [repEmail, setRepEmail] = useState('')
  const [repRole, setRepRole] = useState('')
  const [brandWebsite, setBrandWebsite] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [debounce, setDebounce] = useState<ReturnType<typeof setTimeout> | null>(null)

  const searchBrands = useCallback((q: string) => {
    if (debounce) clearTimeout(debounce)
    if (q.length < 2) { setSearchResults([]); return }
    const t = setTimeout(async () => {
      const res = await fetch(`/api/brands/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setSearchResults(data)
    }, 300)
    setDebounce(t)
  }, [debounce])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/brand-claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand_id: selectedBrand?.id ?? null,
          brand_name: selectedBrand?.name ?? newBrandName,
          rep_name: repName,
          rep_email: repEmail,
          rep_role: repRole,
          brand_website: brandWebsite,
        }),
      })

      if (!res.ok) {
        const body = await res.json()
        throw new Error(body.error || 'Something went wrong')
      }

      setStep('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'success') {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <CheckCircle size={48} className="mx-auto text-success mb-4" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Claim Submitted!</h1>
        <p className="text-muted-foreground mb-4">
          We&apos;ll verify your identity and email domain. You&apos;ll receive login credentials within 48 hours once approved.
        </p>
        <p className="text-sm text-muted-foreground">
          Check your email at <strong>{repEmail}</strong> for updates.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-bold text-foreground mb-2">Claim Your Brand</h1>
      <p className="text-muted-foreground mb-8">
        Verify as the official brand rep to see your reviews, respond publicly, and access insights.
      </p>

      {step === 'search' && (
        <div className="space-y-4">
          {/* Search for brand */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Find your brand</label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder="Search for your brand..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  searchBrands(e.target.value)
                }}
              />
            </div>
          </div>

          {/* Results */}
          {searchResults.length > 0 && (
            <div className="rounded-lg border border-border bg-card divide-y divide-border">
              {searchResults.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => { setSelectedBrand(brand); setStep('form') }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-left cursor-pointer"
                >
                  <Building2 size={18} className="text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{brand.name}</p>
                    {brand.category && <p className="text-xs text-muted-foreground">{brand.category}</p>}
                  </div>
                </button>
              ))}
            </div>
          )}

          {searchQuery.length >= 2 && searchResults.length === 0 && (
            <div className="rounded-lg border border-border bg-card p-4 text-center">
              <p className="text-sm text-muted-foreground mb-3">Brand not found in our directory.</p>
              <Input
                label="Enter your brand name"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                placeholder="Your brand name"
              />
              {newBrandName && (
                <Button
                  className="mt-3 w-full"
                  onClick={() => setStep('form')}
                >
                  Continue with &ldquo;{newBrandName}&rdquo;
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {step === 'form' && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-lg bg-primary-tint p-4 flex items-center gap-3">
            <Building2 size={20} className="text-primary shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">
                Claiming: {selectedBrand?.name ?? newBrandName}
              </p>
              <button
                type="button"
                onClick={() => { setStep('search'); setSelectedBrand(null) }}
                className="text-xs text-primary hover:underline"
              >
                Change brand
              </button>
            </div>
          </div>

          <Input
            id="rep_name"
            label="Your Full Name"
            value={repName}
            onChange={(e) => setRepName(e.target.value)}
            placeholder="Your name"
            required
          />

          <Input
            id="rep_email"
            label="Official Brand Email"
            type="email"
            value={repEmail}
            onChange={(e) => setRepEmail(e.target.value)}
            placeholder="you@brand.example.invalid"
            required
          />
          <p className="text-xs text-muted-foreground -mt-3">
            Use your official brand email - we verify domain ownership.
          </p>

          <Input
            id="rep_role"
            label="Your Role"
            value={repRole}
            onChange={(e) => setRepRole(e.target.value)}
            placeholder="e.g. Marketing Manager, Brand Lead, Founder"
            required
          />

          <Input
            id="brand_website"
            label="Brand Website (optional)"
            value={brandWebsite}
            onChange={(e) => setBrandWebsite(e.target.value)}
            placeholder="https://brand.example.invalid"
          />

          {error && (
            <div className="rounded-lg bg-red-flag-bg p-3 text-sm text-red-flag">{error}</div>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Submitting...' : 'Submit Claim Request'}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Claims are reviewed within 48 hours. We verify via email domain match.
          </p>
        </form>
      )}
    </div>
  )
}
