update public.editorial_publications as publication
   set status = 'draft'
  from public.submissions as submission
 where publication.source_submission_id = submission.id
   and submission.status <> 'accepted'
   and publication.status = 'published';

create or replace function public.unpublish_submission_publication_when_not_accepted()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status <> 'accepted' then
    update public.editorial_publications
       set status = 'draft'
     where source_submission_id = new.id
       and status = 'published';
  end if;
  return new;
end;
$$;

revoke all on function public.unpublish_submission_publication_when_not_accepted() from public, anon, authenticated;

drop trigger if exists submissions_unpublish_linked_publication on public.submissions;
create trigger submissions_unpublish_linked_publication
  after update of status on public.submissions
  for each row
  when (new.status is distinct from old.status and new.status <> 'accepted')
  execute function public.unpublish_submission_publication_when_not_accepted();

create or replace function public.require_accepted_submission_for_publication()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_submission_status public.submission_status;
begin
  if new.status = 'published' and new.source_submission_id is not null then
    select submission.status
      into v_submission_status
      from public.submissions as submission
     where submission.id = new.source_submission_id;

    if v_submission_status is distinct from 'accepted' then
      raise exception using
        errcode = '23514',
        message = 'A linked submission must be accepted before its publication can be published';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.require_accepted_submission_for_publication() from public, anon, authenticated;

drop trigger if exists editorial_publications_require_accepted_submission on public.editorial_publications;
create trigger editorial_publications_require_accepted_submission
  before insert or update of status, source_submission_id on public.editorial_publications
  for each row
  execute function public.require_accepted_submission_for_publication();
