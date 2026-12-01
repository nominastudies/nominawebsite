do $$
begin
  alter publication supabase_realtime add table public.submissions;
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  alter publication supabase_realtime add table public.editorial_publications;
exception
  when duplicate_object then null;
end
$$;
