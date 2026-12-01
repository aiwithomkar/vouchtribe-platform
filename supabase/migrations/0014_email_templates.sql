-- Migration 0014: Email template CMS
--
-- Stores editable email templates for all platform-triggered emails.
-- DB is source of truth; code defaults are fallback if row missing.
-- Admin edits templates via /admin/emails without redeploying.

create table if not exists email_templates (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  description text,
  subject text not null,
  body_html text not null,
  available_variables jsonb default '[]'::jsonb,
  is_enabled boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table email_templates enable row level security;

create policy "Admin full access to email_templates" on email_templates
  for all
  to authenticated
  using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ─── Seed all 9 templates ───────────────────────────────────────────────────
-- HTML copied verbatim from lib/email/resend.ts, with JS template literal
-- interpolations replaced by {{placeholder}} syntax.
-- Variable reference: magic_link_expiry_note and founding_member_line are
-- pre-rendered HTML fragments passed by the caller; empty string = omit.

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'application_received',
  'Application Received',
  'Sent to creator immediately after they submit an application',
  'Application received - check your DMs',
  $body$
      <p>Hey, thanks for applying! We've got it.</p>
      <p>Watch your Instagram DMs - we'll message you within 48 hours.</p>
      <p>Talk soon,<br/>Team VouchTribe</p>
  $body$,
  '[{"name":"email","description":"The applicant email address (used as recipient - not substituted in body)"}]'::jsonb,
  true
);

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'application_approved',
  'Application Approved',
  'Sent when admin approves a creator application - includes one-click login link',
  'You''re in! Click here to get started',
  $body$
      <p>Hey creator, you're approved!</p>
      <p>You're now a VouchTribe member. Submit your first 3 reviews to unlock full access - takes about 10 minutes each.</p>
      <p><a href="{{login_url}}" style="background:#1F4F35;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;font-weight:600;">{{cta_text}}</a></p>
      {{magic_link_expiry_note}}
      {{founding_member_line}}
      <p>See you inside,<br/>Team VouchTribe</p>
  $body$,
  '[{"name":"login_url","description":"One-click login URL (magic link) or /login fallback"},{"name":"cta_text","description":"Button label - changes based on whether magic link is available"},{"name":"magic_link_expiry_note","description":"HTML paragraph noting the 1-hour expiry; empty string when no magic link"},{"name":"founding_member_line","description":"HTML paragraph for founding member badge; empty string when not applicable"}]'::jsonb,
  true
);

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'application_rejected',
  'Application Rejected',
  'Sent when admin rejects a creator application',
  'Thanks for applying - here''s what''s next',
  $body$
      <p>Hey,</p>
      <p>Thanks for your interest. Right now we're only letting in creators with 5K+ followers and at least one real collab.</p>
      <p>Reapply anytime once you hit the mark.</p>
      <p>Team VouchTribe</p>
  $body$,
  '[]'::jsonb,
  true
);

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'access_unlocked',
  'Full Access Unlocked',
  'Sent automatically when a creator submits their 3rd review and unlocks full membership',
  'You''re fully unlocked - welcome to the crew',
  $body$
      <p>Hell yes! Your 3 reviews are done.</p>
      <p>You now have full access to reviews, rates, red flags, and brands active in your niche.</p>
      <p>Thanks for helping build this.</p>
      <p><a href="{{app_url}}/dashboard" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">Open VouchTribe</a></p>
  $body$,
  '[{"name":"app_url","description":"Base URL of the app (e.g. https://vouchtribe.example.invalid)"}]'::jsonb,
  true
);

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'dispute_notification',
  'Dispute Notification',
  'Sent to the reviewer when a brand opens a dispute against one of their reviews',
  'Quick update on one of your reviews',
  $body$
      <p>Hey, a brand disputed one of your reviews.</p>
      <p>We're looking into it and might ask for evidence privately (you stay 100% anonymous). No stress - we've got you.</p>
      <p>Team VouchTribe</p>
  $body$,
  '[]'::jsonb,
  true
);

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'dispute_resolved',
  'Dispute Resolved',
  'Sent to the reviewer when a dispute is resolved - outcome is either kept or removed',
  'Your review dispute is resolved',
  $body$<p>Hey,</p>{{dispute_body}}<p>Team VouchTribe</p>$body$,
  '[{"name":"dispute_body","description":"Pre-rendered HTML paragraph describing the outcome (kept or removed, with optional reason)"}]'::jsonb,
  true
);

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'review_approved',
  'Review Approved',
  'Sent when a review is approved and goes live (both manual queue approval and auto-approve path)',
  'Your review is now live',
  $body$
      <p>Hey,</p>
      <p>Your review for <strong>{{brand_name}}</strong> is live. Thanks for helping other creators dodge the same headache.</p>
      <p><a href="{{app_url}}/brands" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">Browse brands</a></p>
      <p>Team VouchTribe</p>
  $body$,
  '[{"name":"brand_name","description":"Name of the brand being reviewed"},{"name":"app_url","description":"Base URL of the app"}]'::jsonb,
  true
);

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'review_rejected',
  'Review Rejected',
  'Sent when admin rejects a review from the moderation queue',
  'Update on your review submission',
  $body$
      <p>Hey,</p>
      <p>Your review for <strong>{{brand_name}}</strong> didn't get approved.{{reason_line}}</p>
      <p>Make sure it follows the guidelines and try again.</p>
      <p>Team VouchTribe</p>
  $body$,
  '[{"name":"brand_name","description":"Name of the brand being reviewed"},{"name":"reason_line","description":"Optional reason string prefixed with a space, e.g. '' Reason: ...''; empty string when no reason given"}]'::jsonb,
  true
);

insert into email_templates (key, name, description, subject, body_html, available_variables, is_enabled)
values (
  'red_flag_alert',
  'Red Flag Alert',
  'Sent to members who saved or reviewed a brand when it crosses the red-flag threshold - respects notification_preferences opt-out',
  '⚠️ {{brand_name}} just got flagged',
  $body$
      <p>Hey,</p>
      <p>Multiple creators flagged <strong>{{brand_name}}</strong> for payment issues. Better check before you collab.</p>
      <p><a href="{{app_url}}/brands/{{brand_slug}}" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">View brand page</a></p>
      <p style="color:#666;font-size:13px;margin-top:24px;">Don't want these alerts? <a href="{{app_url}}/settings/notifications">Manage your preferences</a></p>
      <p>Team VouchTribe</p>
  $body$,
  '[{"name":"brand_name","description":"Name of the flagged brand"},{"name":"brand_slug","description":"URL slug for the brand page"},{"name":"app_url","description":"Base URL of the app"}]'::jsonb,
  true
);

-- Verify: select key, name, is_enabled from email_templates order by created_at;
-- Expected: 9 rows
