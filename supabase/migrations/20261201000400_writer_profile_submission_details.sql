alter table public.profiles
  add column if not exists address text,
  add column if not exists birth_place text,
  add column if not exists birth_date date,
  add column if not exists gender text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_address_length_check'
  ) then
    alter table public.profiles
      add constraint profiles_address_length_check
        check (address is null or char_length(btrim(address)) between 1 and 500);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_birth_place_length_check'
  ) then
    alter table public.profiles
      add constraint profiles_birth_place_length_check
        check (birth_place is null or char_length(btrim(birth_place)) between 1 and 120);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_gender_value_check'
  ) then
    alter table public.profiles
      add constraint profiles_gender_value_check
        check (gender is null or gender in ('female', 'male', 'other', 'prefer_not_to_say'));
  end if;
end
$$;

grant update (address, birth_place, birth_date, gender)
  on public.profiles to authenticated;

drop policy if exists "Users can update their own writer profile" on public.profiles;
create policy "Users can update their own writer profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and (avatar_path is null or avatar_path like ((select auth.uid())::text || '/%'))
    and (birth_date is null or birth_date <= current_date)
  );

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
    and exists (
      select 1
      from public.profiles as writer_profile
      where writer_profile.id = (select auth.uid())
        and nullif(btrim(writer_profile.full_name), '') is not null
        and nullif(btrim(writer_profile.contact_email), '') is not null
        and nullif(btrim(writer_profile.address), '') is not null
        and nullif(btrim(writer_profile.birth_place), '') is not null
        and writer_profile.birth_date is not null
        and writer_profile.birth_date <= current_date
        and writer_profile.gender in ('female', 'male', 'other', 'prefer_not_to_say')
    )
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
    and exists (
      select 1
      from public.profiles as writer_profile
      where writer_profile.id = (select auth.uid())
        and nullif(btrim(writer_profile.full_name), '') is not null
        and nullif(btrim(writer_profile.contact_email), '') is not null
        and nullif(btrim(writer_profile.address), '') is not null
        and nullif(btrim(writer_profile.birth_place), '') is not null
        and writer_profile.birth_date is not null
        and writer_profile.birth_date <= current_date
        and writer_profile.gender in ('female', 'male', 'other', 'prefer_not_to_say')
    )
  );
