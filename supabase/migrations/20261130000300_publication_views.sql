create table public.publication_views (
  publication_id uuid not null references public.editorial_publications (id) on delete cascade,
  viewer_id uuid not null,
  viewed_at timestamptz not null default now(),
  primary key (publication_id, viewer_id)
);

alter table public.publication_views enable row level security;
revoke all on table public.publication_views from public, anon, authenticated;

create function public.register_publication_view(p_slug text, p_viewer_id uuid)
returns table (view_count bigint)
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
    and p.published_on <= (now() at time zone 'Asia/Jakarta')::date;

  if v_publication_id is null then
    raise exception 'Published publication not found';
  end if;

  insert into public.publication_views (publication_id, viewer_id)
  values (v_publication_id, p_viewer_id)
  on conflict do nothing;

  return query
  select count(v.viewer_id)
  from public.publication_views v
  where v.publication_id = v_publication_id;
end;
$$;

revoke all on function public.register_publication_view(text, uuid) from public, anon, authenticated;
grant execute on function public.register_publication_view(text, uuid) to anon, authenticated;
