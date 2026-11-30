create or replace function public.can_read_published_author_photo(p_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    join public.submissions s on s.user_id = p.id
    join public.editorial_publications ep on ep.source_submission_id = s.id
    where p.avatar_path = p_path
      and s.status = 'accepted'
      and ep.status = 'published'
      and ep.published_on <= (now() at time zone 'Asia/Jakarta')::date
  );
$$;

revoke all on function public.can_read_published_author_photo(text) from public;
grant execute on function public.can_read_published_author_photo(text) to anon, authenticated;

drop policy if exists "Readers can view published authors' profile photos" on storage.objects;
create policy "Readers can view published authors' profile photos"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'nomina-user-profiles'
    and public.can_read_published_author_photo(name)
  );
