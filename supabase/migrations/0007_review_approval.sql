-- Migration 0007: Review approval system

-- Add status column
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected'));
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Set all existing reviews to approved
UPDATE reviews SET status = 'approved' WHERE status IS NULL;

-- Update brand score trigger to only count approved reviews
CREATE OR REPLACE FUNCTION update_brand_scores()
RETURNS trigger AS $$
BEGIN
  UPDATE brands SET
    avg_pay_timeline = (SELECT avg(rating_pay_timeline) FROM reviews WHERE brand_id = NEW.brand_id AND NOT is_removed AND status = 'approved'),
    avg_creative_freedom = (SELECT avg(rating_creative_freedom) FROM reviews WHERE brand_id = NEW.brand_id AND NOT is_removed AND status = 'approved'),
    avg_brief_clarity = (SELECT avg(rating_brief_clarity) FROM reviews WHERE brand_id = NEW.brand_id AND NOT is_removed AND status = 'approved'),
    avg_communication = (SELECT avg(rating_communication) FROM reviews WHERE brand_id = NEW.brand_id AND NOT is_removed AND status = 'approved'),
    avg_overall = (SELECT avg(rating_overall) FROM reviews WHERE brand_id = NEW.brand_id AND NOT is_removed AND status = 'approved'),
    total_reviews = (SELECT count(*) FROM reviews WHERE brand_id = NEW.brand_id AND NOT is_removed AND status = 'approved'),
    would_work_again_pct = (
      SELECT round(100.0 * count(*) FILTER (WHERE would_work_again IN ('yes','maybe')) / nullif(count(*),0), 2)
      FROM reviews WHERE brand_id = NEW.brand_id AND NOT is_removed AND status = 'approved'
    )
  WHERE id = NEW.brand_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Update red flag to only count approved reviews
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
    AND NOT is_removed AND status = 'approved';

  SELECT count(*) INTO low_pay_recent
  FROM reviews
  WHERE brand_id = brand_uuid
    AND rating_pay_timeline <= 2
    AND created_at >= now() - interval '60 days'
    AND NOT is_removed AND status = 'approved';

  IF total_recent >= 3 THEN
    low_pct := (low_pay_recent::numeric / total_recent) * 100;
    IF low_pct > 30 THEN
      UPDATE brands SET is_red_flagged = true, red_flag_triggered_at = now()
      WHERE id = brand_uuid;
    END IF;
  END IF;

  IF EXISTS (
    SELECT 1 FROM brands
    WHERE id = brand_uuid AND is_red_flagged = true
      AND red_flag_triggered_at < now() - interval '90 days'
  ) THEN
    IF (SELECT avg(rating_pay_timeline) FROM reviews
        WHERE brand_id = brand_uuid
          AND created_at >= now() - interval '90 days'
          AND NOT is_removed AND status = 'approved') > 3.5 THEN
      UPDATE brands SET is_red_flagged = false, red_flag_triggered_at = null
      WHERE id = brand_uuid;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Update improvement check to only count approved
CREATE OR REPLACE FUNCTION check_brand_improvement(brand_uuid UUID)
RETURNS void AS $$
DECLARE
  recent_avg NUMERIC;
  older_avg NUMERIC;
  recent_count INTEGER;
  older_count INTEGER;
BEGIN
  SELECT AVG(rating_overall), COUNT(*)
  INTO recent_avg, recent_count
  FROM reviews
  WHERE brand_id = brand_uuid AND is_removed = false AND status = 'approved'
    AND created_at > NOW() - INTERVAL '60 days';

  SELECT AVG(rating_overall), COUNT(*)
  INTO older_avg, older_count
  FROM reviews
  WHERE brand_id = brand_uuid AND is_removed = false AND status = 'approved'
    AND created_at <= NOW() - INTERVAL '60 days';

  IF recent_count >= 3 AND older_count >= 3 AND recent_avg > older_avg + 0.5 THEN
    UPDATE brands SET is_improving = true, improvement_score = recent_avg - older_avg
    WHERE id = brand_uuid;
  ELSE
    UPDATE brands SET is_improving = false, improvement_score = COALESCE(recent_avg - older_avg, 0)
    WHERE id = brand_uuid;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Index for fast queue queries
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status);
