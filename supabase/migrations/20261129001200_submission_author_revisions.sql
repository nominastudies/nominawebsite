drop policy if exists "Submitters can revise pending or rejected submissions"
  on public.submissions;

create policy "Submitters can revise pending or rejected submissions"
  on public.submissions for update to authenticated
  using (
    user_id = (select auth.uid())
    and status in ('pending', 'rejected')
  )
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and (
      cover_image_path is null
      or cover_image_path like ((select auth.uid())::text || '/%')
    )
  );

create or replace function public.protect_submission_author_revisions()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_admin() then
    if old.user_id is distinct from (select auth.uid())
      or old.status not in ('pending', 'rejected')
      or new.id is distinct from old.id
      or new.user_id is distinct from old.user_id
      or new.created_at is distinct from old.created_at
      or new.submission_locale is distinct from old.submission_locale
      or new.admin_notes is distinct from old.admin_notes
      or new.status is distinct from 'pending'::public.submission_status
    then
      raise exception 'Submitters may only revise their own pending or rejected submissions.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_submission_author_revisions on public.submissions;
create trigger protect_submission_author_revisions
  before update on public.submissions
  for each row execute function public.protect_submission_author_revisions();
