-- ─────────────────────────────────────────────────────────────────────────
-- Storage bucket for project images: public read, admin-only write.
-- Public buckets serve files by URL without a SELECT policy; the admin
-- SELECT policy below is what lets the admin panel list/replace files.
-- ─────────────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-images',
  'project-images',
  true,
  5242880, -- 5 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins can list project images"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'project-images' and (select private.is_admin()));

create policy "Admins can upload project images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'project-images' and (select private.is_admin()));

create policy "Admins can update project images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'project-images' and (select private.is_admin()))
  with check (bucket_id = 'project-images' and (select private.is_admin()));

create policy "Admins can delete project images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'project-images' and (select private.is_admin()));
