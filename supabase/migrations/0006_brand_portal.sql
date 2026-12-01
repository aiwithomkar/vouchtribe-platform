-- Migration 0006: Brand portal - improvement tracking + profile fields

-- Brand improvement tracking
ALTER TABLE brands ADD COLUMN IF NOT EXISTS is_improving BOOLEAN DEFAULT false;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS improvement_score NUMERIC DEFAULT 0;

-- Brand profile fields
ALTER TABLE brands ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS contact_email TEXT;

-- Brand claims: add linkedin field
ALTER TABLE brand_claims ADD COLUMN IF NOT EXISTS linkedin_url TEXT;

-- Improvement check function
CREATE OR REPLACE FUNCTION check_brand_improvement(brand_uuid UUID)
RETURNS void AS $$
DECLARE
  recent_avg NUMERIC;
  older_avg NUMERIC;
  recent_count INTEGER;
  older_count INTEGER;
  recent_pay NUMERIC;
BEGIN
  SELECT AVG(rating_overall), COUNT(*), AVG(rating_pay_timeline)
  INTO recent_avg, recent_count, recent_pay
  FROM reviews
  WHERE brand_id = brand_uuid
    AND is_removed = false
    AND created_at > NOW() - INTERVAL '60 days';

  SELECT AVG(rating_overall), COUNT(*)
  INTO older_avg, older_count
  FROM reviews
  WHERE brand_id = brand_uuid
    AND is_removed = false
    AND created_at <= NOW() - INTERVAL '60 days';

  IF recent_count >= 3 AND older_count >= 3 AND recent_avg > older_avg + 0.5 THEN
    UPDATE brands SET
      is_improving = true,
      improvement_score = recent_avg - older_avg
    WHERE id = brand_uuid;
  ELSE
    UPDATE brands SET
      is_improving = false,
      improvement_score = COALESCE(recent_avg - older_avg, 0)
    WHERE id = brand_uuid;
  END IF;
END;
$$ LANGUAGE plpgsql;
