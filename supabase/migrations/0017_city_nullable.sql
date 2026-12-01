-- Remove NOT NULL constraint from city on both tables so the apply form
-- can submit without a city value. Existing rows are unaffected.
-- Run this before deploying the form change that removes the city field.
alter table applications alter column city drop not null;
alter table profiles alter column city drop not null;
