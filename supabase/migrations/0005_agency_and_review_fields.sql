-- Migration 0005: Agency managed fields + review form additions
ALTER TABLE applications ADD COLUMN IF NOT EXISTS is_agency_managed boolean DEFAULT false;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS agency_name text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_agency_managed boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS agency_name text;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS followers_at_collab follower_band;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS collab_source text;
