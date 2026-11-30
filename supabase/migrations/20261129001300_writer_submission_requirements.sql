drop policy if exists "Authenticated users can submit their own writing"
  on public.submissions;

create policy "Authenticated users can submit their own writing"
  on public.submissions for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and admin_notes is null
    and type in ('opinion', 'article')
    and cover_image_path is not null
    and cover_image_path like ((select auth.uid())::text || '/%')
  );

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
    and type in ('opinion', 'article')
    and cover_image_path is not null
    and cover_image_path like ((select auth.uid())::text || '/%')
  );
