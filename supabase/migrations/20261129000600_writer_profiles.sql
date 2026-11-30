alter table public.profiles
  add column if not exists full_name text
    check (full_name is null or char_length(btrim(full_name)) <= 120),
  add column if not exists professional_title text
    check (professional_title is null or char_length(btrim(professional_title)) <= 120),
  add column if not exists affiliation text
    check (affiliation is null or char_length(btrim(affiliation)) <= 160),
  add column if not exists contact_email text
    check (
      contact_email is null or
      (
        char_length(btrim(contact_email)) between 3 and 254
        and contact_email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
      )
    ),
  add column if not exists bio text
    check (bio is null or char_length(btrim(bio)) <= 2000),
  add column if not exists phone text
    check (phone is null or char_length(btrim(phone)) <= 40),
  add column if not exists avatar_path text
    check (
      avatar_path is null or
      (char_length(avatar_path) <= 512 and avatar_path !~ '(^/|[.][.])')
    );

drop policy if exists "Users can update their own writer profile" on public.profiles;
create policy "Users can update their own writer profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and (
      avatar_path is null
      or avatar_path like ((select auth.uid())::text || '/%')
    )
  );

revoke update on public.profiles from public, anon, authenticated;
grant update (full_name, professional_title, affiliation, contact_email, bio, phone, avatar_path)
  on public.profiles to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nomina-user-profiles',
  'Nomina user profile photos',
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

drop policy if exists "Users can read their own profile photos" on storage.objects;
create policy "Users can read their own profile photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'nomina-user-profiles'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select public.is_admin())
    )
  );

drop policy if exists "Users can upload their own profile photos" on storage.objects;
create policy "Users can upload their own profile photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'nomina-user-profiles'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete their own profile photos" on storage.objects;
create policy "Users can delete their own profile photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'nomina-user-profiles'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select public.is_admin())
    )
  );
