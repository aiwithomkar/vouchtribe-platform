-- Migration 0009: Lock anon role out of sensitive tables and columns.
--
-- Why:
--   A behavioural RLS audit on 2026-04-17 showed the anon role can SELECT every
--   column of `reviews` (including reviewer_id, evidence_urls), every column of
--   `brands` (including claimed_by, contact_email), and the entire `site_content`
--   row. The platform's anonymity guarantee - "brands cannot see who posted a
--   review, ever" - depends on reviewer_id never being exposed via the public
--   anon key. Until this migration runs, that guarantee is broken: anyone with
--   the public anon key (which is shipped in the JS bundle) can de-anonymize
--   every reviewer.
--
-- What this fixes:
--   1. reviews:        block anon SELECT entirely; routes that need anonymous
--                      reads must use the public_reviews view (already exists,
--                      strips PII).
--   2. brands:         remove anon read access to PII columns claimed_by and
--                      contact_email.
--   3. site_content:   left readable to anon - the landing page legitimately
--                      reads it for CMS content. Audit confirmed only safe keys
--                      live there (landing copy, FAQ, etc.).
--
-- Verifying after running:
--   Run scripts/qa-rls-deep-audit.mjs (regenerate from git history if deleted).
--   The "🚨 EXPOSED to anon" lines for reviews/brands should disappear.

-- ─── 1. REVIEWS - full lockdown of anon SELECT ────────────────────────────
alter table reviews enable row level security;

-- Drop any policy that grants anon read access. We loop through pg_policies
-- so we catch any name (in case a "Public can view approved reviews" policy
-- was added in the past).
do $$
declare pol record;
begin
  for pol in
    select polname from pg_policy p
    join pg_class c on c.oid = p.polrelid
    where c.relname = 'reviews'
      and ('anon'::regrole = any (p.polroles) or p.polroles = '{0}'::oid[])
      and p.polcmd in ('r', '*')
  loop
    execute format('drop policy %I on reviews', pol.polname);
  end loop;
end $$;

-- Re-assert the canonical policy (idempotent - drop-then-create)
drop policy if exists "Full members can view reviews" on reviews;
create policy "Full members can view reviews" on reviews
  for select
  to authenticated
  using (
    not is_removed and (
      exists (select 1 from profiles where id = auth.uid() and role in ('full_member', 'admin'))
      or reviewer_id = auth.uid()
    )
  );

-- Belt-and-suspenders: revoke table-level grants from anon
revoke select on reviews from anon;

-- ─── 2. PUBLIC_REVIEWS VIEW - confirm anon read access ────────────────────
-- This view already excludes reviewer_id, evidence_urls, status, rejection_reason.
-- All public-facing routes (homepage Recent Reviews) MUST use this view.
-- Migration 0012 creates the public view and grants SELECT after its approval filter is in place.

-- ─── 3. BRANDS - column-level lockdown of PII ─────────────────────────────
-- claimed_by links to a profile; contact_email is brand rep PII.
-- We revoke column-level SELECT from anon. Authenticated full_members and
-- service_role retain access.
revoke select (claimed_by, contact_email) on brands from anon;

-- ─── 4. SAFETY NET - make sure default RLS is on for sensitive tables ─────
-- Idempotent; will not re-toggle if already enabled.
alter table profiles      enable row level security;
alter table applications  enable row level security;
alter table brand_claims  enable row level security;
alter table disputes      enable row level security;
alter table notifications enable row level security;
alter table saved_brands  enable row level security;
alter table review_reports enable row level security;
alter table review_upvotes enable row level security;
alter table audit_log     enable row level security;
