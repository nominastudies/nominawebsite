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
set search_path = ''
as $$
  select
    profile.full_name,
    profile.professional_title,
    profile.affiliation,
    profile.bio,
    profile.avatar_path
  from public.editorial_publications as publication
  left join public.submissions as submission
    on submission.id = publication.source_submission_id
  left join public.profiles as profile
    on profile.id = submission.user_id
   and profile.role = 'user'::public.app_role
   and submission.status = 'accepted'
  where publication.slug = p_slug
    and publication.status = 'published'
  limit 1;
$$;

revoke all on function public.get_editorial_author(text) from public;
grant execute on function public.get_editorial_author(text) to anon, authenticated;
