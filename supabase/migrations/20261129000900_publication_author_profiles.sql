create or replace function public.get_editorial_author(p_slug text)
returns table (
  full_name text,
  professional_title text,
  affiliation text,
  bio text,
  avatar_path text
)
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    p.full_name,
    p.professional_title,
    p.affiliation,
    p.bio,
    p.avatar_path
  from public.editorial_publications ep
  left join public.submissions s
    on s.id = ep.source_submission_id
  left join public.profiles p
    on p.id = coalesce(s.user_id, ep.created_by)
  where ep.slug = p_slug
    and ep.status = 'published'
  limit 1;
$$;

revoke all on function public.get_editorial_author(text) from public;
grant execute on function public.get_editorial_author(text) to anon, authenticated;
