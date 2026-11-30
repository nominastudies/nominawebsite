create type public.app_role as enum ('user', 'admin');
create type public.submission_type as enum ('opinion', 'article', 'memo', 'policy-brief');
create type public.submission_status as enum ('pending', 'in_review', 'accepted', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 5 and 200),
  type public.submission_type not null,
  abstract text not null check (char_length(btrim(abstract)) between 30 and 2000),
  body text not null check (char_length(btrim(body)) between 100 and 100000),
  status public.submission_status not null default 'pending',
  admin_notes text check (admin_notes is null or char_length(admin_notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.set_submission_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_submission_updated_at
  before update on public.submissions
  for each row execute procedure public.set_submission_updated_at();

alter table public.profiles enable row level security;
alter table public.submissions enable row level security;

create policy "Users can read their own profile; admins can read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Submitters can read their own submissions; admins can read all"
  on public.submissions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Authenticated users can submit their own writing"
  on public.submissions for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and admin_notes is null
  );

create policy "Admins can manage submissions"
  on public.submissions for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.submissions to authenticated;
