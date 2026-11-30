create table public.admin_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  email text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

grant select, insert, update, delete on public.admin_requests to authenticated;
grant all on public.admin_requests to service_role;

alter table public.admin_requests enable row level security;

create policy "users read own admin request"
  on public.admin_requests for select to authenticated
  using (auth.uid() = user_id);

create policy "users submit own admin request"
  on public.admin_requests for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending');

create policy "admins read all admin requests"
  on public.admin_requests for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "admins update admin requests"
  on public.admin_requests for update to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "admins delete admin requests"
  on public.admin_requests for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create or replace function public.approve_admin_request(_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _target_user_id uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'Only admins can approve admin requests';
  end if;

  select user_id into _target_user_id
  from public.admin_requests
  where id = _request_id;

  if _target_user_id is null then
    raise exception 'Request not found';
  end if;

  insert into public.user_roles (user_id, role)
  values (_target_user_id, 'admin')
  on conflict (user_id, role) do nothing;

  update public.admin_requests
  set status = 'approved', reviewed_at = now()
  where id = _request_id;
end;
$$;

grant execute on function public.approve_admin_request(uuid) to authenticated;

create policy "admins manage blog media"
  on storage.objects for all to authenticated
  using (bucket_id = 'blog-media' and public.has_role(auth.uid(), 'admin'))
  with check (bucket_id = 'blog-media' and public.has_role(auth.uid(), 'admin'));