-- Add youtube_channel column to applications.
-- Nullable text — stores the channel URL/@handle/ID submitted by the applicant.
-- Additive, zero-risk: existing rows get NULL, no constraints changed.
alter table applications add column if not exists youtube_channel text;
