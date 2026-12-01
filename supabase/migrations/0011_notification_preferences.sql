-- Notification preferences - opt-in/out for non-transactional emails.
-- Transactional emails (application status, review approval, dispute) are
-- always sent because they're tied to user actions. Non-transactional
-- (red flag alerts, future: weekly digest, brand activity) need consent
-- under India IT Rules 2021 + good UX.

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS notification_preferences JSONB DEFAULT '{
  "red_flag_alerts": true,
  "weekly_digest": false
}'::jsonb;

COMMENT ON COLUMN public.profiles.notification_preferences IS
  'User opt-in preferences for non-transactional email notifications. Transactional emails always send.';

-- Backfill existing rows so application code can rely on the field being non-null.
UPDATE public.profiles
SET notification_preferences = '{"red_flag_alerts": true, "weekly_digest": false}'::jsonb
WHERE notification_preferences IS NULL;
