-- Migration 0013: Brand directory lock
--
-- Adds is_directory_locked boolean to brands table.
-- Admin manual override - even brands with reviews can be force-locked.
--
-- Lock logic (app layer):
--   Guest/non-member → always locked
--   Approved creator + 0 reviews → locked ("Be the first to review")
--   Approved creator + 1+ reviews + NOT is_directory_locked → unlocked
--   Admin → always unlocked
--
-- Default: false - lock logic is driven by review count, not this column.
-- Set to true only for manual force-lock (legal issues, disputes, etc).

alter table brands
  add column if not exists is_directory_locked boolean not null default false;

-- Grant anon/authenticated read access to the new column so the public
-- brands directory can show the lock state without a privileged client.
grant select (is_directory_locked) on brands to anon, authenticated;
