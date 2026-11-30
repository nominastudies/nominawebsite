insert into public.profiles (id, email)
select id, email
from auth.users
where email is not null
on conflict (id) do update
set email = excluded.email;
