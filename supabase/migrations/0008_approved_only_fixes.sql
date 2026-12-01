-- Migration 0008: Fix check_red_flag and generate_brand_tags to only count approved reviews
-- Bug: These functions counted pending/rejected reviews, which could trigger false red flags

-- Fix check_red_flag: add status = 'approved' filter
CREATE OR REPLACE FUNCTION check_red_flag(brand_uuid uuid)
RETURNS void AS $$
DECLARE
  total_recent integer;
  low_pay_recent integer;
  low_pct numeric;
BEGIN
  SELECT count(*) INTO total_recent
  FROM reviews
  WHERE brand_id = brand_uuid
    AND created_at >= now() - interval '60 days'
    AND NOT is_removed
    AND status = 'approved';

  SELECT count(*) INTO low_pay_recent
  FROM reviews
  WHERE brand_id = brand_uuid
    AND rating_pay_timeline <= 2
    AND created_at >= now() - interval '60 days'
    AND NOT is_removed
    AND status = 'approved';

  IF total_recent >= 3 THEN
    low_pct := (low_pay_recent::numeric / total_recent) * 100;
    IF low_pct > 30 THEN
      UPDATE brands SET is_red_flagged = true, red_flag_triggered_at = now()
      WHERE id = brand_uuid;
    END IF;
  END IF;

  -- Auto-clear after 90 days if pay average improved
  IF EXISTS (
    SELECT 1 FROM brands
    WHERE id = brand_uuid
      AND is_red_flagged = true
      AND red_flag_triggered_at < now() - interval '90 days'
  ) THEN
    IF (SELECT avg(rating_pay_timeline) FROM reviews
        WHERE brand_id = brand_uuid
          AND created_at >= now() - interval '90 days'
          AND NOT is_removed
          AND status = 'approved') > 3.5 THEN
      UPDATE brands SET is_red_flagged = false, red_flag_triggered_at = null
      WHERE id = brand_uuid;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Fix generate_brand_tags: add status = 'approved' filter
CREATE OR REPLACE FUNCTION generate_brand_tags(brand_uuid uuid)
RETURNS text[] AS $$
DECLARE
  tags text[] := '{}';
  avg_pay numeric;
  avg_creative numeric;
  avg_brief numeric;
  avg_comms numeric;
BEGIN
  SELECT avg(rating_pay_timeline), avg(rating_creative_freedom),
         avg(rating_brief_clarity), avg(rating_communication)
  INTO avg_pay, avg_creative, avg_brief, avg_comms
  FROM reviews
  WHERE brand_id = brand_uuid
    AND NOT is_removed
    AND status = 'approved';

  IF avg_pay >= 4 THEN tags := array_append(tags, 'Pays on time'); END IF;
  IF avg_pay <= 2 THEN tags := array_append(tags, 'Late payments'); END IF;
  IF avg_creative >= 4 THEN tags := array_append(tags, 'Creative freedom'); END IF;
  IF avg_creative <= 2 THEN tags := array_append(tags, 'Rigid briefs'); END IF;
  IF avg_brief >= 4 THEN tags := array_append(tags, 'Clear briefs'); END IF;
  IF avg_brief <= 2 THEN tags := array_append(tags, 'Vague briefs'); END IF;
  IF avg_comms >= 4 THEN tags := array_append(tags, 'Great communication'); END IF;
  IF avg_comms <= 2 THEN tags := array_append(tags, 'Poor communication'); END IF;

  RETURN tags;
END;
$$ LANGUAGE plpgsql;
