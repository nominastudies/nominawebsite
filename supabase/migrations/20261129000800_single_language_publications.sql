alter table public.editorial_publications
  add column if not exists content_title text
    check (content_title is null or char_length(btrim(content_title)) between 5 and 200),
  add column if not exists content_excerpt text
    check (content_excerpt is null or char_length(btrim(content_excerpt)) between 30 and 2000),
  add column if not exists content_body text
    check (content_body is null or char_length(btrim(content_body)) between 100 and 100000);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nomina-publication-covers',
  'Nomina publication covers',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']::text[]
)
on conflict (id) do update
set
  name = excluded.name,
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Readers can view publication covers" on storage.objects;
create policy "Readers can view publication covers"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'nomina-publication-covers');

drop policy if exists "Admins can upload publication covers" on storage.objects;
create policy "Admins can upload publication covers"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'nomina-publication-covers'
    and (select public.is_admin())
  );

drop policy if exists "Admins can update publication covers" on storage.objects;
create policy "Admins can update publication covers"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'nomina-publication-covers'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'nomina-publication-covers'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete publication covers" on storage.objects;
create policy "Admins can delete publication covers"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'nomina-publication-covers'
    and (select public.is_admin())
  );
