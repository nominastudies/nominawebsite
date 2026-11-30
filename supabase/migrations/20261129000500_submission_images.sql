alter table public.submissions
  add column if not exists cover_image_path text
  check (
    cover_image_path is null or
    (char_length(cover_image_path) <= 512 and cover_image_path !~ '(^/|[.][.])')
  );

drop policy if exists "Authenticated users can submit their own writing" on public.submissions;
create policy "Authenticated users can submit their own writing"
  on public.submissions for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and admin_notes is null
    and (
      cover_image_path is null
      or cover_image_path like ((select auth.uid())::text || '/%')
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nomina-submission-images',
  'Nomina submission images',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']::text[]
)
on conflict (id) do update
set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can read their own submission images" on storage.objects;
create policy "Users can read their own submission images"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'nomina-submission-images'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select public.is_admin())
    )
  );

drop policy if exists "Users can upload their own submission images" on storage.objects;
create policy "Users can upload their own submission images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'nomina-submission-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete their own submission images" on storage.objects;
create policy "Users can delete their own submission images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'nomina-submission-images'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select public.is_admin())
    )
  );
