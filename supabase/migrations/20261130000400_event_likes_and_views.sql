create table if not exists public.event_likes (
  event_id uuid not null references public.editorial_events (id) on delete cascade,
  voter_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (event_id, voter_id)
);

alter table public.event_likes enable row level security;
revoke all on table public.event_likes from public, anon, authenticated;

create or replace function public.get_event_like_state(p_slug text, p_voter_id uuid)
returns table (like_count bigint, liked boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select count(l.voter_id), coalesce(bool_or(l.voter_id = p_voter_id), false)
  from public.editorial_events e
  left join public.event_likes l on l.event_id = e.id
  where e.slug = p_slug
    and e.status in ('published', 'cancelled')
  group by e.id;
$$;

create or replace function public.toggle_event_like(p_slug text, p_voter_id uuid)
returns table (like_count bigint, liked boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event_id uuid;
begin
  select e.id
  into v_event_id
  from public.editorial_events e
  where e.slug = p_slug
    and e.status in ('published', 'cancelled')
  for update;

  if v_event_id is null then
    raise exception 'Published event not found';
  end if;

  if exists (
    select 1
    from public.event_likes l
    where l.event_id = v_event_id
      and l.voter_id = p_voter_id
  ) then
    delete from public.event_likes l
    where l.event_id = v_event_id
      and l.voter_id = p_voter_id;
  else
    insert into public.event_likes (event_id, voter_id)
    values (v_event_id, p_voter_id)
    on conflict do nothing;
  end if;

  return query
  select count(l.voter_id), exists (
    select 1
    from public.event_likes own_like
    where own_like.event_id = v_event_id
      and own_like.voter_id = p_voter_id
  )
  from public.event_likes l
  where l.event_id = v_event_id;
end;
$$;

revoke all on function public.get_event_like_state(text, uuid) from public, anon, authenticated;
revoke all on function public.toggle_event_like(text, uuid) from public, anon, authenticated;
grant execute on function public.get_event_like_state(text, uuid) to anon, authenticated;
grant execute on function public.toggle_event_like(text, uuid) to anon, authenticated;

create table if not exists public.event_views (
  event_id uuid not null references public.editorial_events (id) on delete cascade,
  viewer_id uuid not null,
  viewed_at timestamptz not null default now(),
  primary key (event_id, viewer_id)
);

alter table public.event_views enable row level security;
revoke all on table public.event_views from public, anon, authenticated;

create or replace function public.register_event_view(p_slug text, p_viewer_id uuid)
returns table (view_count bigint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event_id uuid;
begin
  select e.id
  into v_event_id
  from public.editorial_events e
  where e.slug = p_slug
    and e.status in ('published', 'cancelled');

  if v_event_id is null then
    raise exception 'Published event not found';
  end if;

  insert into public.event_views (event_id, viewer_id)
  values (v_event_id, p_viewer_id)
  on conflict do nothing;

  return query
  select count(v.viewer_id)
  from public.event_views v
  where v.event_id = v_event_id;
end;
$$;

revoke all on function public.register_event_view(text, uuid) from public, anon, authenticated;
grant execute on function public.register_event_view(text, uuid) to anon, authenticated;
