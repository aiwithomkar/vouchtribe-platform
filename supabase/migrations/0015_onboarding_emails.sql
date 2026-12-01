-- Migration 0015: Onboarding email sequence log
--
-- Tracks which onboarding nurture emails have been sent to each newly-approved
-- creator. A daily Netlify Scheduled Function (netlify/functions/onboarding-emails.ts)
-- reads this table to enforce "each email fires exactly once" dedup.
--
-- Sequence: Day 1, Day 3, Day 7 after applications.verified_at.
-- Kill switch: the scheduled function only queries profiles with role='member'.
-- Once a creator earns 'full_member', they drop out of the query automatically.

create table if not exists onboarding_email_log (
  id          uuid        primary key default gen_random_uuid(),
  profile_id  uuid        not null references profiles(id) on delete cascade,
  email_key   text        not null,   -- 'onboarding_day1' | 'onboarding_day3' | 'onboarding_day7'
  sent_at     timestamptz not null default now(),
  unique (profile_id, email_key)
);

alter table onboarding_email_log enable row level security;

-- Only the service role (scheduled function, admin client) can access this table.
-- No user-facing access is needed.
create policy "service role manages onboarding log"
  on onboarding_email_log
  for all
  to service_role
  using (true)
  with check (true);

create index onboarding_email_log_profile_idx on onboarding_email_log(profile_id);

-- Seed the three onboarding email templates into the email_templates CMS
-- so copy is editable from /admin/emails without redeploying.
-- Follows the same pattern as migration 0014.
insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values
(
  'onboarding_day1',
  'Onboarding Day 1',
  'Sent ~24h after a creator is approved. Welcomes them and shows them what they can do.',
  'You''re in — here''s how VouchTribe works',
  '<p>Hey,</p>
<p>Welcome to VouchTribe. You''re now a verified creator.</p>
<p>Here''s what you can do right now:</p>
<ul>
  <li><strong>Browse brand reviews</strong> — see how other creators rated brands on pay, creative freedom, and communication.</li>
  <li><strong>Write a review</strong> — share your own collab experiences anonymously. Every review you write brings you closer to full access.</li>
</ul>
<p><a href="{{app_url}}/brands" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">Browse the brand directory →</a></p>
<p>Team VouchTribe</p>',
  '["app_url"]'::jsonb,
  true
),
(
  'onboarding_day3',
  'Onboarding Day 3',
  'Sent ~3 days after approval if still role=member. Nudges them to write their first review.',
  'Write your first review — takes 3 minutes',
  '<p>Hey,</p>
<p>VouchTribe only works because creators share honestly. Your experience — good or bad — helps someone else make a smarter decision before their next collab.</p>
<p>Writing {{reviews_needed}} reviews unlocks your full access to see all brand ratings and creator experiences.</p>
<p><a href="{{app_url}}/reviews/new" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">Write your first review →</a></p>
<p>It takes about 3 minutes. Anonymous. No brand can see your name.</p>
<p>Team VouchTribe</p>',
  '["app_url", "reviews_needed"]'::jsonb,
  true
),
(
  'onboarding_day7',
  'Onboarding Day 7',
  'Sent ~7 days after approval if still role=member. Light re-engagement with social proof.',
  'What creators are sharing on VouchTribe',
  '<p>Hey,</p>
<p>Creators are actively reviewing brands on VouchTribe — payment timelines, creative freedom, contract red flags.</p>
<p>You''re one or two reviews away from seeing everything they''re saying.</p>
<p><a href="{{app_url}}/brands" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">See what''s being shared →</a></p>
<p>Team VouchTribe</p>',
  '["app_url"]'::jsonb,
  true
)
on conflict (key) do nothing;
