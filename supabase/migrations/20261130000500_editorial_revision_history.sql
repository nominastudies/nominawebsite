create table if not exists public.editorial_revisions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('submission', 'publication')),
  entity_id uuid not null,
  revision_number integer not null check (revision_number > 0),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('created', 'updated', 'deleted')),
  changed_fields text[] not null default array[]::text[],
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now(),
  unique (entity_type, entity_id, revision_number)
);

create index if not exists editorial_revisions_entity_idx
  on public.editorial_revisions (entity_type, entity_id, revision_number desc);

alter table public.editorial_revisions enable row level security;

drop policy if exists "Admins can view editorial revisions" on public.editorial_revisions;
create policy "Admins can view editorial revisions"
  on public.editorial_revisions
  for select
  to authenticated
  using (public.is_admin());

grant select on public.editorial_revisions to authenticated;

create or replace function public.capture_editorial_revision()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_entity_type text;
  v_entity_id uuid;
  v_action text;
  v_before jsonb;
  v_after jsonb;
  v_changed_fields text[];
begin
  v_entity_type := case
    when tg_table_name = 'submissions' then 'submission'
    else 'publication'
  end;

  if tg_op = 'INSERT' then
    v_action := 'created';
    v_before := null;
    v_after := to_jsonb(new);
    v_changed_fields := array['record']::text[];
  elsif tg_op = 'UPDATE' then
    v_action := 'updated';
    v_before := to_jsonb(old);
    v_after := to_jsonb(new);
    select coalesce(array_agg(fields.key order by fields.key), array[]::text[])
      into v_changed_fields
      from (
        select key
          from jsonb_object_keys(v_before) as before_keys(key)
        union
        select key
          from jsonb_object_keys(v_after) as after_keys(key)
      ) as fields
      where (v_before -> fields.key) is distinct from (v_after -> fields.key);
  else
    v_action := 'deleted';
    v_before := to_jsonb(old);
    v_after := null;
    v_changed_fields := array['record']::text[];
  end if;

  v_entity_id := (coalesce(v_after, v_before) ->> 'id')::uuid;
  insert into public.editorial_revisions (
    entity_type,
    entity_id,
    revision_number,
    actor_id,
    action,
    changed_fields,
    before_data,
    after_data
  )
  values (
    v_entity_type,
    v_entity_id::uuid,
    coalesce((
      select max(revision_number)
        from public.editorial_revisions
       where entity_type = v_entity_type
         and entity_id = v_entity_id::uuid
    ), 0) + 1,
    (select auth.uid()),
    v_action,
    v_changed_fields,
    v_before,
    v_after
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.capture_editorial_revision() from public, anon, authenticated;

drop trigger if exists submissions_capture_editorial_revision on public.submissions;
create trigger submissions_capture_editorial_revision
  after insert or update or delete on public.submissions
  for each row execute function public.capture_editorial_revision();

drop trigger if exists editorial_publications_capture_revision on public.editorial_publications;
create trigger editorial_publications_capture_revision
  after insert or update or delete on public.editorial_publications
  for each row execute function public.capture_editorial_revision();
