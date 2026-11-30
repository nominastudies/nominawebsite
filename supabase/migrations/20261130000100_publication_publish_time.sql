alter table public.editorial_publications
  add column published_time time;

update public.editorial_publications
set published_time = (created_at at time zone 'Asia/Jakarta')::time
where published_time is null;

alter table public.editorial_publications
  alter column published_time set not null;
