create table public.publication_likes (
  publication_id uuid not null references public.editorial_publications (id) on delete cascade,
  voter_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (publication_id, voter_id)
);

alter table public.publication_likes enable row level security;
revoke all on table public.publication_likes from public, anon, authenticated;

create function public.get_publication_like_state(p_slug text, p_voter_id uuid)
returns table (like_count bigint, liked boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select count(l.voter_id), coalesce(bool_or(l.voter_id = p_voter_id), false)
  from public.editorial_publications p
  left join public.publication_likes l on l.publication_id = p.id
  where p.slug = p_slug
    and p.status = 'published'
    and p.published_on <= (now() at time zone 'Asia/Jakarta')::date
  group by p.id;
$$;

create function public.toggle_publication_like(p_slug text, p_voter_id uuid)
returns table (like_count bigint, liked boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_publication_id uuid;
begin
  select p.id
  into v_publication_id
  from public.editorial_publications p
  where p.slug = p_slug
    and p.status = 'published'
    and p.published_on <= (now() at time zone 'Asia/Jakarta')::date
  for update;

  if v_publication_id is null then
    raise exception 'Published publication not found';
  end if;

  if exists (
    select 1
    from public.publication_likes l
    where l.publication_id = v_publication_id
      and l.voter_id = p_voter_id
  ) then
    delete from public.publication_likes l
    where l.publication_id = v_publication_id
      and l.voter_id = p_voter_id;
  else
    insert into public.publication_likes (publication_id, voter_id)
    values (v_publication_id, p_voter_id)
    on conflict do nothing;
  end if;

  return query
  select count(l.voter_id), exists (
    select 1
    from public.publication_likes own_like
    where own_like.publication_id = v_publication_id
      and own_like.voter_id = p_voter_id
  )
  from public.publication_likes l
  where l.publication_id = v_publication_id;
end;
$$;

revoke all on function public.get_publication_like_state(text, uuid) from public, anon, authenticated;
revoke all on function public.toggle_publication_like(text, uuid) from public, anon, authenticated;
grant execute on function public.get_publication_like_state(text, uuid) to anon, authenticated;
grant execute on function public.toggle_publication_like(text, uuid) to anon, authenticated;
