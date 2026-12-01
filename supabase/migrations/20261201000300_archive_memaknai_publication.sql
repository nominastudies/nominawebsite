update public.editorial_publications
set status = 'archived',
    updated_at = now()
where slug = 'memaknai-moderasi-beragama-di-ruang-urban-padat-jakarta-07fd1550'
  and status = 'published';
