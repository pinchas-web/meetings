-- Restrict existing app-files storage; all other buckets are untouched.
update storage.buckets set public = false, file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'] where id = 'app-files';
drop policy if exists "app files public read" on storage.objects;
drop policy if exists "team reads app files" on storage.objects;
create policy "team reads app files" on storage.objects for select to authenticated
  using (bucket_id = 'app-files' and public.my_role(((storage.foldername(name))[1])::uuid) in ('owner','member'));

-- Resolve membership only for the authenticated, confirmed account, regardless of signup settings.
create or replace function public.my_role(ws uuid)
returns text language sql stable security definer set search_path = public as $$
  select m.role from public.members m join auth.users u on u.id = auth.uid()
  where m.workspace_id = ws and lower(m.email) = lower(u.email)
    and u.email_confirmed_at is not null and u.deleted_at is null;
$$;
create or replace function public.create_workspace(p_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid; confirmed_email text;
begin
  select lower(email) into confirmed_email from auth.users
    where id = auth.uid() and email_confirmed_at is not null and deleted_at is null;
  if confirmed_email is null then raise exception 'not signed in or email not confirmed'; end if;
  lock table public.workspaces in exclusive mode;
  if exists (select 1 from public.workspaces) then raise exception 'no access'; end if;
  insert into public.workspaces(name) values(left(p_name,120)) returning id into new_id;
  insert into public.members(workspace_id,email,role) values(new_id,confirmed_email,'owner');
  return new_id;
end;
$$;
revoke execute on function public.my_role(uuid), public.create_workspace(text), public.sales_sees(uuid,text,jsonb) from public, anon;
grant execute on function public.my_role(uuid), public.create_workspace(text), public.sales_sees(uuid,text,jsonb) to authenticated;
alter function public.is_lead_stage(text) set search_path = public;
