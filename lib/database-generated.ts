// AUTO-GENERATED - DO NOT EDIT BY HAND
// Source: PostgREST OpenAPI spec at <SUPABASE_URL>/rest/v1/
// Preferred regen: `npx supabase login && npx supabase gen types typescript --project-id <ref> > lib/database-generated.ts`

export type Json = string | number | boolean | null | { [k: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      applications: {
        Row: {
          id: string
          created_at: string
          full_name: string
          email: string
          instagram_handle: string
          platform: 'instagram' | 'youtube' | 'both'
          niche: string[]
          follower_band: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          city: string
          why_join: string | null
          status: 'pending' | 'dm_sent' | 'verified' | 'rejected'
          dm_sent_at: string | null
          verified_at: string | null
          admin_notes: string | null
          founding_member: boolean
          is_agency_managed: boolean
          agency_name: string | null
          youtube_channel: string | null
          youtube_subscribers: number | null
          youtube_channel_id: string | null
          auto_approved: boolean
        }
        Insert: {
          id?: string
          created_at?: string
          full_name: string
          email: string
          instagram_handle: string
          platform: 'instagram' | 'youtube' | 'both'
          niche: string[]
          follower_band: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          city?: string | null
          why_join?: string | null
          status?: 'pending' | 'dm_sent' | 'verified' | 'rejected'
          dm_sent_at?: string | null
          verified_at?: string | null
          admin_notes?: string | null
          founding_member?: boolean
          is_agency_managed?: boolean
          agency_name?: string | null
          youtube_channel?: string | null
          youtube_subscribers?: number | null
          youtube_channel_id?: string | null
          auto_approved?: boolean
        }
        Update: {
          id?: string
          created_at?: string
          full_name?: string
          email?: string
          instagram_handle?: string
          platform?: 'instagram' | 'youtube' | 'both'
          niche?: string[]
          follower_band?: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          city?: string
          why_join?: string | null
          status?: 'pending' | 'dm_sent' | 'verified' | 'rejected'
          dm_sent_at?: string | null
          verified_at?: string | null
          admin_notes?: string | null
          founding_member?: boolean
          is_agency_managed?: boolean
          agency_name?: string | null
          youtube_channel?: string | null
          youtube_subscribers?: number | null
          youtube_channel_id?: string | null
          auto_approved?: boolean
        }
        Relationships: [
        ]
      }

      audit_log: {
        Row: {
          id: string
          created_at: string
          admin_id: string
          action_type: string
          target_table: string | null
          target_id: string | null
          details: unknown | null
        }
        Insert: {
          id?: string
          created_at?: string
          admin_id: string
          action_type: string
          target_table?: string | null
          target_id?: string | null
          details?: unknown | null
        }
        Update: {
          id?: string
          created_at?: string
          admin_id?: string
          action_type?: string
          target_table?: string | null
          target_id?: string | null
          details?: unknown | null
        }
        Relationships: [
          {
            foreignKeyName: 'audit_log_admin_id_fkey'
            columns: ['admin_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }

      brand_claims: {
        Row: {
          id: string
          created_at: string
          brand_id: string
          rep_name: string
          rep_email: string
          rep_role: string
          brand_website: string | null
          linkedin_url: string | null
          status: string
          verified_at: string | null
          admin_notes: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          brand_id: string
          rep_name: string
          rep_email: string
          rep_role: string
          brand_website?: string | null
          linkedin_url?: string | null
          status?: string
          verified_at?: string | null
          admin_notes?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          brand_id?: string
          rep_name?: string
          rep_email?: string
          rep_role?: string
          brand_website?: string | null
          linkedin_url?: string | null
          status?: string
          verified_at?: string | null
          admin_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'brand_claims_brand_id_fkey'
            columns: ['brand_id']
            isOneToOne: false
            referencedRelation: 'brands'
            referencedColumns: ['id']
          },
        ]
      }

      brands: {
        Row: {
          id: string
          created_at: string
          name: string
          slug: string
          category: string | null
          website: string | null
          logo_url: string | null
          is_claimed: boolean
          claimed_by: string | null
          claimed_at: string | null
          is_verified_responsive: boolean
          is_red_flagged: boolean
          red_flag_triggered_at: string | null
          avg_pay_timeline: number | null
          avg_creative_freedom: number | null
          avg_brief_clarity: number | null
          avg_communication: number | null
          avg_overall: number | null
          total_reviews: number
          would_work_again_pct: number | null
          is_improving: boolean
          improvement_score: number
          description: string | null
          contact_email: string | null
          view_count: number
        }
        Insert: {
          id?: string
          created_at?: string
          name: string
          slug: string
          category?: string | null
          website?: string | null
          logo_url?: string | null
          is_claimed?: boolean
          claimed_by?: string | null
          claimed_at?: string | null
          is_verified_responsive?: boolean
          is_red_flagged?: boolean
          red_flag_triggered_at?: string | null
          avg_pay_timeline?: number | null
          avg_creative_freedom?: number | null
          avg_brief_clarity?: number | null
          avg_communication?: number | null
          avg_overall?: number | null
          total_reviews?: number
          would_work_again_pct?: number | null
          is_improving?: boolean
          improvement_score?: number
          description?: string | null
          contact_email?: string | null
          view_count?: number
        }
        Update: {
          id?: string
          created_at?: string
          name?: string
          slug?: string
          category?: string | null
          website?: string | null
          logo_url?: string | null
          is_claimed?: boolean
          claimed_by?: string | null
          claimed_at?: string | null
          is_verified_responsive?: boolean
          is_red_flagged?: boolean
          red_flag_triggered_at?: string | null
          avg_pay_timeline?: number | null
          avg_creative_freedom?: number | null
          avg_brief_clarity?: number | null
          avg_communication?: number | null
          avg_overall?: number | null
          total_reviews?: number
          would_work_again_pct?: number | null
          is_improving?: boolean
          improvement_score?: number
          description?: string | null
          contact_email?: string | null
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: 'brands_claimed_by_fkey'
            columns: ['claimed_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }

      disputes: {
        Row: {
          id: string
          created_at: string
          review_id: string
          brand_id: string
          submitted_by: string | null
          reason: string
          status: 'open' | 'under_review' | 'resolved_keep' | 'resolved_remove'
          reviewer_response: string | null
          reviewer_evidence_urls: string[] | null
          admin_decision: string | null
          resolved_at: string | null
          resolved_by: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          review_id: string
          brand_id: string
          submitted_by?: string | null
          reason: string
          status?: 'open' | 'under_review' | 'resolved_keep' | 'resolved_remove'
          reviewer_response?: string | null
          reviewer_evidence_urls?: string[] | null
          admin_decision?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          review_id?: string
          brand_id?: string
          submitted_by?: string | null
          reason?: string
          status?: 'open' | 'under_review' | 'resolved_keep' | 'resolved_remove'
          reviewer_response?: string | null
          reviewer_evidence_urls?: string[] | null
          admin_decision?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'disputes_review_id_fkey'
            columns: ['review_id']
            isOneToOne: false
            referencedRelation: 'reviews'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'disputes_brand_id_fkey'
            columns: ['brand_id']
            isOneToOne: false
            referencedRelation: 'brands'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'disputes_submitted_by_fkey'
            columns: ['submitted_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'disputes_resolved_by_fkey'
            columns: ['resolved_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }

      notifications: {
        Row: {
          id: string
          created_at: string
          user_id: string
          type: string
          payload: unknown | null
          is_read: boolean
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          type: string
          payload?: unknown | null
          is_read?: boolean
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          type?: string
          payload?: unknown | null
          is_read?: boolean
        }
        Relationships: [
          {
            foreignKeyName: 'notifications_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }

      profiles: {
        Row: {
          id: string
          created_at: string
          application_id: string | null
          instagram_handle: string
          platform: 'instagram' | 'youtube' | 'both'
          niche: string[]
          follower_band: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          city: string
          role: 'member' | 'full_member' | 'brand_rep' | 'admin'
          review_count: number
          is_founding_member: boolean
          is_active: boolean
          is_dm_verified: boolean
          onboarding_complete: boolean
          is_agency_managed: boolean
          agency_name: string | null
        }
        Insert: {
          id: string
          created_at?: string
          application_id?: string | null
          instagram_handle: string
          platform: 'instagram' | 'youtube' | 'both'
          niche: string[]
          follower_band: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          city?: string | null
          role?: 'member' | 'full_member' | 'brand_rep' | 'admin'
          review_count?: number
          is_founding_member?: boolean
          is_active?: boolean
          is_dm_verified?: boolean
          onboarding_complete?: boolean
          is_agency_managed?: boolean
          agency_name?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          application_id?: string | null
          instagram_handle?: string
          platform?: 'instagram' | 'youtube' | 'both'
          niche?: string[]
          follower_band?: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          city?: string
          role?: 'member' | 'full_member' | 'brand_rep' | 'admin'
          review_count?: number
          is_founding_member?: boolean
          is_active?: boolean
          is_dm_verified?: boolean
          onboarding_complete?: boolean
          is_agency_managed?: boolean
          agency_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'profiles_application_id_fkey'
            columns: ['application_id']
            isOneToOne: false
            referencedRelation: 'applications'
            referencedColumns: ['id']
          },
        ]
      }

      review_reports: {
        Row: {
          id: string
          created_at: string
          review_id: string
          reporter_id: string
          reason: string
          details: string | null
          status: string
        }
        Insert: {
          id?: string
          created_at?: string
          review_id: string
          reporter_id: string
          reason: string
          details?: string | null
          status?: string
        }
        Update: {
          id?: string
          created_at?: string
          review_id?: string
          reporter_id?: string
          reason?: string
          details?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'review_reports_review_id_fkey'
            columns: ['review_id']
            isOneToOne: false
            referencedRelation: 'reviews'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'review_reports_reporter_id_fkey'
            columns: ['reporter_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }

      review_upvotes: {
        Row: {
          id: string
          created_at: string
          review_id: string
          member_id: string
        }
        Insert: {
          id?: string
          created_at?: string
          review_id: string
          member_id: string
        }
        Update: {
          id?: string
          created_at?: string
          review_id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'review_upvotes_review_id_fkey'
            columns: ['review_id']
            isOneToOne: false
            referencedRelation: 'reviews'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'review_upvotes_member_id_fkey'
            columns: ['member_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }

      reviews: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          reviewer_id: string
          brand_id: string
          reviewer_follower_band: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          reviewer_niche: string[]
          collab_type: 'paid' | 'gifted' | 'barter' | 'affiliate'
          collab_month: number
          collab_year: number
          deliverables: string[] | null
          rate_band: 'none' | 'under_5k' | '5k_10k' | '10k_25k' | '25k_50k' | '50k_1l' | 'above_1l'
          rating_pay_timeline: number | null
          rating_creative_freedom: number | null
          rating_brief_clarity: number | null
          rating_communication: number | null
          rating_overall: number | null
          would_work_again: string | null
          experience_summary: string
          contract_red_flags: string[] | null
          evidence_urls: string[] | null
          is_under_dispute: boolean
          is_removed: boolean
          brand_response: string | null
          brand_responded_at: string | null
          collab_platform: 'instagram' | 'youtube' | 'both' | null
          upvote_count: number
          followers_at_collab: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus' | null
          collab_source: string | null
          status: string
          rejection_reason: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          reviewer_id: string
          brand_id: string
          reviewer_follower_band: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          reviewer_niche: string[]
          collab_type: 'paid' | 'gifted' | 'barter' | 'affiliate'
          collab_month: number
          collab_year: number
          deliverables?: string[] | null
          rate_band: 'none' | 'under_5k' | '5k_10k' | '10k_25k' | '25k_50k' | '50k_1l' | 'above_1l'
          rating_pay_timeline?: number | null
          rating_creative_freedom?: number | null
          rating_brief_clarity?: number | null
          rating_communication?: number | null
          rating_overall?: number | null
          would_work_again?: string | null
          experience_summary: string
          contract_red_flags?: string[] | null
          evidence_urls?: string[] | null
          is_under_dispute?: boolean
          is_removed?: boolean
          brand_response?: string | null
          brand_responded_at?: string | null
          collab_platform?: 'instagram' | 'youtube' | 'both' | null
          upvote_count?: number
          followers_at_collab?: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus' | null
          collab_source?: string | null
          status?: string
          rejection_reason?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          reviewer_id?: string
          brand_id?: string
          reviewer_follower_band?: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
          reviewer_niche?: string[]
          collab_type?: 'paid' | 'gifted' | 'barter' | 'affiliate'
          collab_month?: number
          collab_year?: number
          deliverables?: string[] | null
          rate_band?: 'none' | 'under_5k' | '5k_10k' | '10k_25k' | '25k_50k' | '50k_1l' | 'above_1l'
          rating_pay_timeline?: number | null
          rating_creative_freedom?: number | null
          rating_brief_clarity?: number | null
          rating_communication?: number | null
          rating_overall?: number | null
          would_work_again?: string | null
          experience_summary?: string
          contract_red_flags?: string[] | null
          evidence_urls?: string[] | null
          is_under_dispute?: boolean
          is_removed?: boolean
          brand_response?: string | null
          brand_responded_at?: string | null
          collab_platform?: 'instagram' | 'youtube' | 'both' | null
          upvote_count?: number
          followers_at_collab?: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus' | null
          collab_source?: string | null
          status?: string
          rejection_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'reviews_reviewer_id_fkey'
            columns: ['reviewer_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'reviews_brand_id_fkey'
            columns: ['brand_id']
            isOneToOne: false
            referencedRelation: 'brands'
            referencedColumns: ['id']
          },
        ]
      }

      saved_brands: {
        Row: {
          id: string
          created_at: string
          member_id: string
          brand_id: string
        }
        Insert: {
          id?: string
          created_at?: string
          member_id: string
          brand_id: string
        }
        Update: {
          id?: string
          created_at?: string
          member_id?: string
          brand_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'saved_brands_member_id_fkey'
            columns: ['member_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'saved_brands_brand_id_fkey'
            columns: ['brand_id']
            isOneToOne: false
            referencedRelation: 'brands'
            referencedColumns: ['id']
          },
        ]
      }

      site_content: {
        Row: {
          key: string
          value: unknown
          updated_at: string
        }
        Insert: {
          key: string
          value: unknown
          updated_at?: string
        }
        Update: {
          key?: string
          value?: unknown
          updated_at?: string
        }
        Relationships: [
        ]
      }
      email_templates: {
        Row: {
          id: string
          key: string
          name: string
          description: string | null
          subject: string
          body_html: string
          available_variables: unknown
          is_enabled: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          name: string
          description?: string | null
          subject: string
          body_html: string
          available_variables?: unknown
          is_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          name?: string
          description?: string | null
          subject?: string
          body_html?: string
          available_variables?: unknown
          is_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      onboarding_email_log: {
        Row: {
          id: string
          profile_id: string
          email_key: string
          sent_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          email_key: string
          sent_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          email_key?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'onboarding_email_log_profile_id_fkey'
            columns: ['profile_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }

    }
    Views: {
      public_reviews: {
        Row: {
          id: string | null
          created_at: string | null
          updated_at: string | null
          brand_id: string | null
          reviewer_follower_band: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus' | null
          reviewer_niche: string[] | null
          collab_platform: 'instagram' | 'youtube' | 'both' | null
          collab_type: 'paid' | 'gifted' | 'barter' | 'affiliate' | null
          collab_month: number | null
          collab_year: number | null
          deliverables: string[] | null
          rate_band: 'none' | 'under_5k' | '5k_10k' | '10k_25k' | '25k_50k' | '50k_1l' | 'above_1l' | null
          rating_pay_timeline: number | null
          rating_creative_freedom: number | null
          rating_brief_clarity: number | null
          rating_communication: number | null
          rating_overall: number | null
          would_work_again: string | null
          experience_summary: string | null
          contract_red_flags: string[] | null
          is_under_dispute: boolean | null
          is_removed: boolean | null
          brand_response: string | null
          brand_responded_at: string | null
          upvote_count: number | null
        }
        Insert: {
          id?: string | null
          created_at?: string | null
          updated_at?: string | null
          brand_id?: string | null
          reviewer_follower_band?: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus' | null
          reviewer_niche?: string[] | null
          collab_platform?: 'instagram' | 'youtube' | 'both' | null
          collab_type?: 'paid' | 'gifted' | 'barter' | 'affiliate' | null
          collab_month?: number | null
          collab_year?: number | null
          deliverables?: string[] | null
          rate_band?: 'none' | 'under_5k' | '5k_10k' | '10k_25k' | '25k_50k' | '50k_1l' | 'above_1l' | null
          rating_pay_timeline?: number | null
          rating_creative_freedom?: number | null
          rating_brief_clarity?: number | null
          rating_communication?: number | null
          rating_overall?: number | null
          would_work_again?: string | null
          experience_summary?: string | null
          contract_red_flags?: string[] | null
          is_under_dispute?: boolean | null
          is_removed?: boolean | null
          brand_response?: string | null
          brand_responded_at?: string | null
          upvote_count?: number | null
        }
        Update: {
          id?: string | null
          created_at?: string | null
          updated_at?: string | null
          brand_id?: string | null
          reviewer_follower_band?: '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus' | null
          reviewer_niche?: string[] | null
          collab_platform?: 'instagram' | 'youtube' | 'both' | null
          collab_type?: 'paid' | 'gifted' | 'barter' | 'affiliate' | null
          collab_month?: number | null
          collab_year?: number | null
          deliverables?: string[] | null
          rate_band?: 'none' | 'under_5k' | '5k_10k' | '10k_25k' | '25k_50k' | '50k_1l' | 'above_1l' | null
          rating_pay_timeline?: number | null
          rating_creative_freedom?: number | null
          rating_brief_clarity?: number | null
          rating_communication?: number | null
          rating_overall?: number | null
          would_work_again?: string | null
          experience_summary?: string | null
          contract_red_flags?: string[] | null
          is_under_dispute?: boolean | null
          is_removed?: boolean | null
          brand_response?: string | null
          brand_responded_at?: string | null
          upvote_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'public_reviews_brand_id_fkey'
            columns: ['brand_id']
            isOneToOne: false
            referencedRelation: 'brands'
            referencedColumns: ['id']
          },
        ]
      }

    }
    Functions: {
      check_red_flag: { Args: { brand_uuid: string }; Returns: unknown }
      check_brand_improvement: { Args: { brand_uuid: string }; Returns: unknown }
      increment_brand_view: { Args: { brand_id: string }; Returns: undefined }
    }
    Enums: { [k: string]: never }
    CompositeTypes: { [k: string]: never }
  }
}
