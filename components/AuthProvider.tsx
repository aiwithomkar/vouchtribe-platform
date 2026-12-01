'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

interface BrandClaim {
  brandName: string
  brandSlug: string
}

interface AuthState {
  user: User | null
  role: string | null
  loading: boolean
  /** If the user has an approved brand claim, this holds the brand info */
  brandClaim: BrandClaim | null
  /** True when user has both a creator profile AND an approved brand claim */
  hasDualAccess: boolean
}

const AuthContext = createContext<AuthState>({ user: null, role: null, loading: true, brandClaim: null, hasDualAccess: false })

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, role: null, loading: true, brandClaim: null, hasDualAccess: false })

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setState({ user: null, role: null, loading: false, brandClaim: null, hasDualAccess: false })
      return
    }
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setState({ user: null, role: null, loading: false, brandClaim: null, hasDualAccess: false })
        return
      }

      // Fetch profile and approved brand claim in parallel
      const [profileRes, claimRes] = await Promise.all([
        supabase.from('profiles').select('role').eq('id', user.id).single(),
        supabase.from('brand_claims').select('brand_id').eq('rep_email', user.email!).eq('status', 'approved').limit(1).single(),
      ])

      const role = profileRes.data?.role ?? null
      let brandClaim: BrandClaim | null = null

      if (claimRes.data) {
        const { data: brand } = await supabase
          .from('brands')
          .select('name, slug')
          .eq('id', claimRes.data.brand_id)
          .single()

        if (brand) {
          brandClaim = { brandName: brand.name, brandSlug: brand.slug }
        }
      }

      const isCreator = role === 'member' || role === 'full_member'
      const hasDualAccess = isCreator && brandClaim !== null

      setState({ user, role, loading: false, brandClaim, hasDualAccess })
    }

    load()

    // Listen for auth state changes (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setState({ user: null, role: null, loading: false, brandClaim: null, hasDualAccess: false })
      } else {
        // Re-fetch role on auth change
        load()
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={state}>
      {children}
    </AuthContext.Provider>
  )
}
