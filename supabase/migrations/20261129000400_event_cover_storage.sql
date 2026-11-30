insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nomina-event-covers',
  'Nomina event covers',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']::text[]
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can read Nomina event covers" on storage.objects;
create policy "Admins can read Nomina event covers"
on storage.objects
for select
to authenticated
using (bucket_id = 'nomina-event-covers' and (select public.is_admin()));

drop policy if exists "Admins can upload Nomina event covers" on storage.objects;
create policy "Admins can upload Nomina event covers"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'nomina-event-covers' and (select public.is_admin()));

drop policy if exists "Admins can update Nomina event covers" on storage.objects;
create policy "Admins can update Nomina event covers"
on storage.objects
for update
to authenticated
using (bucket_id = 'nomina-event-covers' and (select public.is_admin()))
with check (bucket_id = 'nomina-event-covers' and (select public.is_admin()));
