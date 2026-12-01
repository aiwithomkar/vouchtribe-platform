-- Brand profile view tracking.
-- Additive, zero-risk: existing rows default to 0.
alter table brands add column if not exists view_count bigint not null default 0;

-- Atomic increment. Doing the +1 inside a single UPDATE avoids the
-- read-modify-write race that a "SELECT then UPDATE" from the app would have
-- under concurrent views. Called from the server via the service-role client.
create or replace function increment_brand_view(brand_id uuid)
returns void
language sql
as $$
  update brands set view_count = view_count + 1 where id = brand_id;
$$;
