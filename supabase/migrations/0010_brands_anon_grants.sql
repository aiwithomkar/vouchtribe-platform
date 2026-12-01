-- Migration 0010: Lock down brands PII columns from the anon role.
--
-- Why a follow-up is needed:
--   Migration 0009 ran `REVOKE SELECT (claimed_by, contact_email) ON brands FROM anon`,
--   but PostgreSQL column-level revoke does NOT override a table-level grant. Supabase's
--   default setup grants `SELECT` on every public table to the anon role, so column-level
--   revokes are silently ignored.
--
--   Verified post-0009: anon could still read `claimed_by` (e.g. Mamaearth → Aarav's user
--   id, boAt → brandrep@test's id). This is a smaller leak than the reviews one but
--   still breaks creator anonymity by inference (claim timestamps + review timestamps
--   could correlate brand reps to specific creators).
--
-- Fix pattern:
--   1. REVOKE ALL on brands FROM anon (kills the table-level grant)
--   2. GRANT SELECT on the SAFE column subset only - claimed_by + contact_email are
--      now structurally inaccessible to anon clients.
--
-- After applying: re-run scripts/qa-verify-rls.mjs. Test C should error with
-- "permission denied for table brands" or return only the safe columns.

revoke all on brands from anon;

grant select (
  id,
  created_at,
  name,
  slug,
  category,
  website,
  logo_url,
  is_claimed,
  is_verified_responsive,
  is_red_flagged,
  red_flag_triggered_at,
  is_improving,
  improvement_score,
  avg_pay_timeline,
  avg_creative_freedom,
  avg_brief_clarity,
  avg_communication,
  avg_overall,
  total_reviews,
  would_work_again_pct,
  description
) on brands to anon;

-- Note: claimed_by and contact_email are deliberately omitted.
-- Authenticated users (full_member, brand_rep, admin) still get all columns
-- via existing GRANTs to `authenticated` role - only the unauthenticated
-- public surface is constrained.
