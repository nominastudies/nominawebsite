alter table public.submissions
  add column if not exists submission_locale text not null default 'en'
    check (submission_locale in ('en', 'id'));

alter table public.editorial_publications
  add column if not exists source_submission_id uuid
    references public.submissions (id) on delete set null;

create unique index if not exists editorial_publications_source_submission_uidx
  on public.editorial_publications (source_submission_id)
  where source_submission_id is not null;
