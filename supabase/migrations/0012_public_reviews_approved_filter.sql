-- Migration 0012: Filter public_reviews to approved-only
--
-- The public_reviews view (created out-of-band, body now persisted by
-- this migration) previously filtered only on `is_removed`. This meant
-- pending and rejected reviews could surface in any consumer of the view
-- - homepage Recent Reviews, /brands/[slug] profile, brand-portal pages.
--
-- Adding status = 'approved' aligns the view with its semantic name:
-- "publicly safe projection of reviews." Pending/rejected reviews
-- belong to the admin moderation queue (which queries the raw reviews
-- table directly), not the public view.
--
-- This also unblocks brand-portal /reviews and /analytics from
-- querying public_reviews - they now correctly see only approved
-- reviews of brands the rep claimed.
--
-- Safe to apply: every existing consumer of public_reviews already
-- expects approved-only data (verified pre-migration).

create or replace view public_reviews as
select
  id, created_at, updated_at, brand_id,
  reviewer_follower_band, reviewer_niche,
  collab_platform, collab_type, collab_month, collab_year,
  deliverables, rate_band,
  rating_pay_timeline, rating_creative_freedom,
  rating_brief_clarity, rating_communication, rating_overall,
  would_work_again, experience_summary,
  contract_red_flags, is_under_dispute, is_removed,
  brand_response, brand_responded_at, upvote_count
from reviews
where not is_removed
  and status = 'approved';

-- Re-grant SELECT to anon and authenticated. CREATE OR REPLACE in Postgres
-- preserves existing grants, but stating them explicitly is belt-and-suspenders
-- and documents the access model in the migration history.
grant select on public_reviews to anon;
grant select on public_reviews to authenticated;
