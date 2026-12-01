-- ============================================================
-- Influencer Brand Review Platform - Initial Schema
-- ============================================================

-- ENUMS

create type platform_type as enum ('instagram', 'youtube', 'both');
create type follower_band as enum ('5k_10k', '10k_50k', '50k_200k', '200k_1m', '1m_plus');
create type collab_type as enum ('paid', 'gifted', 'barter', 'affiliate');
create type rate_band as enum ('none', 'under_5k', '5k_10k', '10k_25k', '25k_50k', '50k_1l', 'above_1l');
create type application_status as enum ('pending', 'dm_sent', 'verified', 'rejected');
create type user_role as enum ('member', 'full_member', 'brand_rep', 'admin');
create type dispute_status as enum ('open', 'under_review', 'resolved_keep', 'resolved_remove');

-- APPLICATIONS (pre-auth, public form submissions)

create table applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  full_name text not null,
  email text not null unique,
  instagram_handle text not null,
  platform platform_type not null,
  niche text[] not null,
  follower_band follower_band not null,
  city text not null,
  why_join text,
  status application_status default 'pending',
  dm_sent_at timestamptz,
  verified_at timestamptz,
  admin_notes text,
  founding_member boolean default false
);

-- PROFILES (created post-verification via Supabase Auth)

create table profiles (
  id uuid primary key references auth.users(id),
  created_at timestamptz default now(),
  application_id uuid references applications(id),
  instagram_handle text not null,
  platform platform_type not null,
  niche text[] not null,
  follower_band follower_band not null,
  city text not null,
  role user_role default 'member',
  review_count integer default 0,
  is_founding_member boolean default false,
  is_active boolean default true
);

-- BRANDS (auto-created on first review, or manually by admin)

create table brands (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  name text not null unique,
  slug text not null unique,
  category text,
  website text,
  logo_url text,
  is_claimed boolean default false,
  claimed_by uuid references profiles(id),
  claimed_at timestamptz,
  is_verified_responsive boolean default false,
  is_red_flagged boolean default false,
  red_flag_triggered_at timestamptz,
  avg_pay_timeline numeric(3,2),
  avg_creative_freedom numeric(3,2),
  avg_brief_clarity numeric(3,2),
  avg_communication numeric(3,2),
  avg_overall numeric(3,2),
  total_reviews integer default 0,
  would_work_again_pct numeric(5,2)
);

-- REVIEWS

create table reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  reviewer_id uuid references profiles(id) not null,
  brand_id uuid references brands(id) not null,
  reviewer_follower_band follower_band not null,
  reviewer_niche text[] not null,
  collab_type collab_type not null,
  collab_month integer not null check (collab_month between 1 and 12),
  collab_year integer not null,
  deliverables text[],
  rate_band rate_band not null,
  rating_pay_timeline integer check (rating_pay_timeline between 1 and 5),
  rating_creative_freedom integer check (rating_creative_freedom between 1 and 5),
  rating_brief_clarity integer check (rating_brief_clarity between 1 and 5),
  rating_communication integer check (rating_communication between 1 and 5),
  rating_overall integer check (rating_overall between 1 and 5),
  would_work_again text check (would_work_again in ('yes', 'no', 'maybe')),
  experience_summary text not null,
  contract_red_flags text[],
  evidence_urls text[],
  is_under_dispute boolean default false,
  is_removed boolean default false,
  brand_response text,
  brand_responded_at timestamptz,
  unique (reviewer_id, brand_id)
);

-- DISPUTES

create table disputes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  review_id uuid references reviews(id) not null,
  brand_id uuid references brands(id) not null,
  submitted_by uuid references profiles(id),
  reason text not null,
  status dispute_status default 'open',
  reviewer_response text,
  reviewer_evidence_urls text[],
  admin_decision text,
  resolved_at timestamptz,
  resolved_by uuid references profiles(id)
);

-- NOTIFICATIONS

create table notifications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  user_id uuid references profiles(id) not null,
  type text not null,
  payload jsonb,
  is_read boolean default false
);

-- INDEXES

create index on reviews(brand_id);
create index on reviews(reviewer_id);
create index on reviews(created_at);
create index on brands(slug);
create index on brands(is_red_flagged);
create index on applications(status);
create index on applications(email);

-- FUNCTION: update brand aggregate scores after review insert/update

create or replace function update_brand_scores()
returns trigger as $$
begin
  update brands set
    avg_pay_timeline = (select avg(rating_pay_timeline) from reviews where brand_id = new.brand_id and not is_removed),
    avg_creative_freedom = (select avg(rating_creative_freedom) from reviews where brand_id = new.brand_id and not is_removed),
    avg_brief_clarity = (select avg(rating_brief_clarity) from reviews where brand_id = new.brand_id and not is_removed),
    avg_communication = (select avg(rating_communication) from reviews where brand_id = new.brand_id and not is_removed),
    avg_overall = (select avg(rating_overall) from reviews where brand_id = new.brand_id and not is_removed),
    total_reviews = (select count(*) from reviews where brand_id = new.brand_id and not is_removed),
    would_work_again_pct = (
      select round(100.0 * count(*) filter (where would_work_again in ('yes','maybe')) / nullif(count(*),0), 2)
      from reviews where brand_id = new.brand_id and not is_removed
    )
  where id = new.brand_id;
  return new;
end;
$$ language plpgsql;

create trigger after_review_change
after insert or update on reviews
for each row execute function update_brand_scores();

-- FUNCTION: check and trigger red flag on brand

create or replace function check_red_flag(brand_uuid uuid)
returns void as $$
declare
  low_pay_count integer;
begin
  select count(*) into low_pay_count
  from reviews
  where brand_id = brand_uuid
    and rating_pay_timeline <= 2
    and created_at >= now() - interval '60 days'
    and not is_removed;

  if low_pay_count >= 3 then
    update brands set is_red_flagged = true, red_flag_triggered_at = now()
    where id = brand_uuid;
  end if;
end;
$$ language plpgsql;

-- FUNCTION: increment review count and upgrade member role

create or replace function handle_review_submitted()
returns trigger as $$
begin
  update profiles set
    review_count = review_count + 1,
    role = case when review_count + 1 >= 3 then 'full_member'::user_role else role end
  where id = new.reviewer_id;
  return new;
end;
$$ language plpgsql;

create trigger on_review_insert
after insert on reviews
for each row execute function handle_review_submitted();

-- RLS POLICIES

alter table applications enable row level security;
alter table profiles enable row level security;
alter table brands enable row level security;
alter table reviews enable row level security;
alter table disputes enable row level security;
alter table notifications enable row level security;

-- Applications: anyone can insert, only admin can read/update
create policy "Anyone can submit application" on applications
  for insert with check (true);

create policy "Admin can manage applications" on applications
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Profiles: all authenticated users can read public profile data, edit own
create policy "Authenticated users can view profiles" on profiles
  for select using (auth.role() = 'authenticated');

create policy "Users can update own profile" on profiles
  for update using (id = auth.uid());

-- Brands: anyone can read, admin/brand_rep can update
create policy "Anyone can view brands" on brands
  for select using (true);

create policy "Admin can manage brands" on brands
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Brand rep can update own brand" on brands
  for update using (claimed_by = auth.uid());

-- Reviews: full_members can read non-removed reviews, members can insert
create policy "Members can submit reviews" on reviews
  for insert with check (
    exists (select 1 from profiles where id = auth.uid() and role in ('member', 'full_member'))
  );

create policy "Full members can view reviews" on reviews
  for select using (
    not is_removed and (
      exists (select 1 from profiles where id = auth.uid() and role in ('full_member', 'admin'))
      or reviewer_id = auth.uid()
    )
  );

create policy "Users can update own reviews" on reviews
  for update using (reviewer_id = auth.uid());

-- Disputes: only admin and involved parties
create policy "Admin can manage disputes" on disputes
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Involved parties can view disputes" on disputes
  for select using (
    submitted_by = auth.uid()
    or exists (
      select 1 from reviews where reviews.id = disputes.review_id and reviews.reviewer_id = auth.uid()
    )
  );

-- Notifications: users can only see their own
create policy "Users can view own notifications" on notifications
  for select using (user_id = auth.uid());

create policy "Users can update own notifications" on notifications
  for update using (user_id = auth.uid());
