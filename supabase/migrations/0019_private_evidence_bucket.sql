-- Store optional review attachments in a private, size-limited Supabase bucket.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('evidence', 'evidence', false, 5242880, ARRAY['image/jpeg','image/png','image/webp','application/pdf'])
ON CONFLICT (id) DO UPDATE SET public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

CREATE POLICY "Members upload their own evidence"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'evidence' AND split_part(name, '/', 1) = auth.uid()::text);
