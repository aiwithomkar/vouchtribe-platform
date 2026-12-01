-- Migration 0002: Percentage-based red flag, 90-day review gap, brand tags

-- Allow multiple reviews per brand with 90-day gap
ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_reviewer_id_brand_id_key;

-- Enforce 90-day gap between reviews for same brand by same member
CREATE OR REPLACE FUNCTION check_review_gap()
RETURNS trigger AS $$
DECLARE
  last_review_date timestamptz;
BEGIN
  SELECT created_at INTO last_review_date
  FROM reviews
  WHERE reviewer_id = NEW.reviewer_id
    AND brand_id = NEW.brand_id
    AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
  ORDER BY created_at DESC
  LIMIT 1;

  IF last_review_date IS NOT NULL AND (NEW.created_at - last_review_date) < interval '90 days' THEN
    RAISE EXCEPTION 'You can only review this brand once every 90 days. Last review was on %', last_review_date::date;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_review_gap
BEFORE INSERT ON reviews
FOR EACH ROW EXECUTE FUNCTION check_review_gap();

-- Improved red flag logic (percentage-based with auto-clear)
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
    AND NOT is_removed;

  SELECT count(*) INTO low_pay_recent
  FROM reviews
  WHERE brand_id = brand_uuid
    AND rating_pay_timeline <= 2
    AND created_at >= now() - interval '60 days'
    AND NOT is_removed;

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
          AND NOT is_removed) > 3.5 THEN
      UPDATE brands SET is_red_flagged = false, red_flag_triggered_at = null
      WHERE id = brand_uuid;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Auto-generated brand tags function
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
  WHERE brand_id = brand_uuid AND NOT is_removed;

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
