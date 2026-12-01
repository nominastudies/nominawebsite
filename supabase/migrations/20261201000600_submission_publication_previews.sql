create table if not exists public.submission_publication_previews (
  source_submission_id uuid primary key
    references public.submissions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  slug text not null,
  type public.submission_type not null,
  title_en text not null,
  title_id text not null,
  content_title text,
  cover_image_url text,
  status public.editorial_status not null,
  published_on date not null,
  updated_at timestamptz not null
);

alter table public.submission_publication_previews enable row level security;

drop policy if exists "Submitters can view own publication previews; admins can view all"
  on public.submission_publication_previews;
create policy "Submitters can view own publication previews; admins can view all"
  on public.submission_publication_previews for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

revoke all on public.submission_publication_previews from anon, authenticated;
grant select on public.submission_publication_previews to authenticated;

create index if not exists submission_publication_previews_user_idx
  on public.submission_publication_previews (user_id);

create or replace function public.sync_submission_publication_preview()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.source_submission_id is not null then
      delete from public.submission_publication_previews
       where source_submission_id = old.source_submission_id;
    end if;
    return old;
  end if;

  if tg_op = 'UPDATE'
     and old.source_submission_id is distinct from new.source_submission_id
     and old.source_submission_id is not null then
    delete from public.submission_publication_previews
     where source_submission_id = old.source_submission_id;
  end if;

  if new.source_submission_id is null then
    return new;
  end if;

  insert into public.submission_publication_previews (
    source_submission_id,
    user_id,
    slug,
    type,
    title_en,
    title_id,
    content_title,
    cover_image_url,
    status,
    published_on,
    updated_at
  )
  select
    new.source_submission_id,
    submission.user_id,
    new.slug,
    new.type,
    new.title_en,
    new.title_id,
    new.content_title,
    new.cover_image_url,
    new.status,
    new.published_on,
    new.updated_at
  from public.submissions as submission
  where submission.id = new.source_submission_id
  on conflict (source_submission_id) do update
    set user_id = excluded.user_id,
        slug = excluded.slug,
        type = excluded.type,
        title_en = excluded.title_en,
        title_id = excluded.title_id,
        content_title = excluded.content_title,
        cover_image_url = excluded.cover_image_url,
        status = excluded.status,
        published_on = excluded.published_on,
        updated_at = excluded.updated_at;

  return new;
end;
$$;

revoke all on function public.sync_submission_publication_preview() from public, anon, authenticated;

drop trigger if exists editorial_publications_sync_submission_preview
  on public.editorial_publications;
create trigger editorial_publications_sync_submission_preview
  after insert or update or delete on public.editorial_publications
  for each row execute function public.sync_submission_publication_preview();

insert into public.submission_publication_previews (
  source_submission_id,
  user_id,
  slug,
  type,
  title_en,
  title_id,
  content_title,
  cover_image_url,
  status,
  published_on,
  updated_at
)
select
  publication.source_submission_id,
  submission.user_id,
  publication.slug,
  publication.type,
  publication.title_en,
  publication.title_id,
  publication.content_title,
  publication.cover_image_url,
  publication.status,
  publication.published_on,
  publication.updated_at
from public.editorial_publications as publication
join public.submissions as submission
  on submission.id = publication.source_submission_id
on conflict (source_submission_id) do update
  set user_id = excluded.user_id,
      slug = excluded.slug,
      type = excluded.type,
      title_en = excluded.title_en,
      title_id = excluded.title_id,
      content_title = excluded.content_title,
      cover_image_url = excluded.cover_image_url,
      status = excluded.status,
      published_on = excluded.published_on,
      updated_at = excluded.updated_at;

do $$
begin
  alter publication supabase_realtime add table public.submission_publication_previews;
exception
  when duplicate_object then null;
end
$$;
