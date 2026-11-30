create type public.editorial_status as enum ('draft', 'published', 'archived');
create type public.editorial_event_status as enum ('draft', 'published', 'cancelled', 'archived');
create type public.event_format as enum ('online', 'in-person', 'hybrid');
create type public.event_timezone as enum ('Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'Asia/Singapore', 'UTC');
create type public.event_category as enum ('discussion', 'academy');

create table public.editorial_publications (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  type public.submission_type not null,
  theme smallint not null check (theme between 1 and 6),
  title_en text not null check (char_length(btrim(title_en)) between 5 and 200),
  title_id text not null check (char_length(btrim(title_id)) between 5 and 200),
  excerpt_en text not null check (char_length(btrim(excerpt_en)) between 30 and 1200),
  excerpt_id text not null check (char_length(btrim(excerpt_id)) between 30 and 1200),
  body_en text not null check (char_length(btrim(body_en)) between 100 and 100000),
  body_id text not null check (char_length(btrim(body_id)) between 100 and 100000),
  authors text not null check (char_length(btrim(authors)) between 2 and 500),
  published_on date not null,
  cover_image_url text check (
    cover_image_url is null or
    (char_length(cover_image_url) <= 2048 and cover_image_url ~* '^(https://|/images/)')
  ),
  external_url text check (
    external_url is null or
    (char_length(external_url) <= 2048 and external_url ~* '^https?://')
  ),
  reading_minutes smallint check (reading_minutes is null or reading_minutes between 1 and 240),
  featured boolean not null default false,
  status public.editorial_status not null default 'draft',
  seo_title_en text check (seo_title_en is null or char_length(seo_title_en) <= 70),
  seo_title_id text check (seo_title_id is null or char_length(seo_title_id) <= 70),
  seo_description_en text check (seo_description_en is null or char_length(seo_description_en) <= 160),
  seo_description_id text check (seo_description_id is null or char_length(seo_description_id) <= 160),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.editorial_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  type public.event_category not null,
  theme smallint not null check (theme between 1 and 6),
  title_en text not null check (char_length(btrim(title_en)) between 5 and 200),
  title_id text not null check (char_length(btrim(title_id)) between 5 and 200),
  summary_en text not null check (char_length(btrim(summary_en)) between 30 and 800),
  summary_id text not null check (char_length(btrim(summary_id)) between 30 and 800),
  description_en text not null check (char_length(btrim(description_en)) between 50 and 100000),
  description_id text not null check (char_length(btrim(description_id)) between 50 and 100000),
  starts_on date not null,
  starts_at time not null,
  ends_on date not null,
  ends_at time not null,
  timezone public.event_timezone not null default 'Asia/Jakarta',
  format public.event_format not null,
  venue_en text not null check (char_length(btrim(venue_en)) between 2 and 250),
  venue_id text not null check (char_length(btrim(venue_id)) between 2 and 250),
  address text check (address is null or char_length(address) <= 1000),
  speakers text check (speakers is null or char_length(speakers) <= 2000),
  capacity integer check (capacity is null or capacity between 1 and 1000000),
  registration_url text check (
    registration_url is null or
    (char_length(registration_url) <= 2048 and registration_url ~* '^https?://')
  ),
  recording_url text check (
    recording_url is null or
    (char_length(recording_url) <= 2048 and recording_url ~* '^https?://')
  ),
  cover_image_url text check (
    cover_image_url is null or
    (char_length(cover_image_url) <= 2048 and cover_image_url ~* '^(https://|/images/)')
  ),
  status public.editorial_event_status not null default 'draft',
  seo_title_en text check (seo_title_en is null or char_length(seo_title_en) <= 70),
  seo_title_id text check (seo_title_id is null or char_length(seo_title_id) <= 70),
  seo_description_en text check (seo_description_en is null or char_length(seo_description_en) <= 160),
  seo_description_id text check (seo_description_id is null or char_length(seo_description_id) <= 160),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on > starts_on or (ends_on = starts_on and ends_at > starts_at))
);

create index editorial_publications_listing_idx
  on public.editorial_publications (status, published_on desc);
create index editorial_events_listing_idx
  on public.editorial_events (status, starts_on, starts_at);

create function public.set_editorial_content_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_editorial_publication_updated_at
  before update on public.editorial_publications
  for each row execute procedure public.set_editorial_content_updated_at();

create trigger set_editorial_event_updated_at
  before update on public.editorial_events
  for each row execute procedure public.set_editorial_content_updated_at();

alter table public.editorial_publications enable row level security;
alter table public.editorial_events enable row level security;

create policy "Readers can view published publications"
  on public.editorial_publications for select to anon, authenticated
  using (status = 'published' and published_on <= (now() at time zone 'Asia/Jakarta')::date);

create policy "Admins can view all publications"
  on public.editorial_publications for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can create publications"
  on public.editorial_publications for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can update publications"
  on public.editorial_publications for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete publications"
  on public.editorial_publications for delete to authenticated
  using ((select public.is_admin()));

create policy "Readers can view published events"
  on public.editorial_events for select to anon, authenticated
  using (status in ('published', 'cancelled'));

create policy "Admins can view all events"
  on public.editorial_events for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can create events"
  on public.editorial_events for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can update events"
  on public.editorial_events for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete events"
  on public.editorial_events for delete to authenticated
  using ((select public.is_admin()));

grant select on public.editorial_publications, public.editorial_events to anon, authenticated;
grant insert, update, delete on public.editorial_publications, public.editorial_events to authenticated;
