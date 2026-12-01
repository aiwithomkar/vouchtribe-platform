-- Migration 0003: Add collab_platform to reviews
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS collab_platform platform_type;
