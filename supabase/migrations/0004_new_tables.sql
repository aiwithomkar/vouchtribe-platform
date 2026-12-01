-- Migration 0004: Review reports, audit log, saved brands, upvotes, onboarding flag, brand claims

-- Brand claims
CREATE TABLE IF NOT EXISTS brand_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  brand_id uuid REFERENCES brands(id) NOT NULL,
  rep_name text NOT NULL,
  rep_email text NOT NULL,
  rep_role text NOT NULL,
  brand_website text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  verified_at timestamptz,
  admin_notes text
);
ALTER TABLE brand_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit brand claim" ON brand_claims FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can manage brand claims" ON brand_claims FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE INDEX IF NOT EXISTS idx_brand_claims_brand ON brand_claims(brand_id);
CREATE INDEX IF NOT EXISTS idx_brand_claims_status ON brand_claims(status);

-- Review reports
CREATE TABLE IF NOT EXISTS review_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  review_id uuid REFERENCES reviews(id) NOT NULL,
  reporter_id uuid REFERENCES profiles(id) NOT NULL,
  reason text NOT NULL CHECK (reason IN ('fake_review', 'promotional', 'abusive', 'other')),
  details text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed')),
  UNIQUE (review_id, reporter_id)
);
ALTER TABLE review_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can report" ON review_reports FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid())
);
CREATE POLICY "Admin can manage reports" ON review_reports FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Audit log
CREATE TABLE IF NOT EXISTS audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  admin_id uuid REFERENCES profiles(id) NOT NULL,
  action_type text NOT NULL,
  target_table text,
  target_id text,
  details jsonb
);
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin can view audit log" ON audit_log FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE INDEX IF NOT EXISTS idx_audit_log_created ON audit_log(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action_type);

-- Saved brands
CREATE TABLE IF NOT EXISTS saved_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  member_id uuid REFERENCES profiles(id) NOT NULL,
  brand_id uuid REFERENCES brands(id) NOT NULL,
  UNIQUE (member_id, brand_id)
);
ALTER TABLE saved_brands ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members manage own saves" ON saved_brands FOR ALL USING (member_id = auth.uid());

-- Review upvotes
CREATE TABLE IF NOT EXISTS review_upvotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  review_id uuid REFERENCES reviews(id) NOT NULL,
  member_id uuid REFERENCES profiles(id) NOT NULL,
  UNIQUE (review_id, member_id)
);
ALTER TABLE review_upvotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members manage own upvotes" ON review_upvotes FOR ALL USING (member_id = auth.uid());

-- Add upvote_count to reviews
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS upvote_count integer DEFAULT 0;

-- Trigger to maintain upvote_count
CREATE OR REPLACE FUNCTION update_upvote_count()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE reviews SET upvote_count = upvote_count + 1 WHERE id = NEW.review_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE reviews SET upvote_count = upvote_count - 1 WHERE id = OLD.review_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_upvote_change
AFTER INSERT OR DELETE ON review_upvotes
FOR EACH ROW EXECUTE FUNCTION update_upvote_count();

-- Onboarding flag
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_complete boolean DEFAULT false;

-- Site content table for CMS persistence
CREATE TABLE IF NOT EXISTS site_content (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read site content" ON site_content FOR SELECT USING (true);
CREATE POLICY "Admin can manage site content" ON site_content FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
