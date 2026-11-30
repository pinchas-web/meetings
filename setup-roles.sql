-- הרשאות מיוחדות למערכת "הפגישות שלי". מריצים אחרי setup.sql.
-- מזכירה (member): רואה ומעדכנת הכל, לא מוחקת.
-- איש מכירות (sales): רואה רק מתעניינים, ואת הפגישות והמעקבים שלהם. לא רואה תשלומים וחבילות. לא מוחק.

alter table public.members drop constraint if exists members_role_check;
alter table public.members add constraint members_role_check check (role in ('owner', 'member', 'sales', 'viewer'));

create or replace function public.is_lead_stage(s text)
returns boolean language sql immutable as $$
  select coalesce(s, '') in ('מתעניין חדש', 'בשיחות', 'לא רלוונטי');
$$;

create or replace function public.sales_sees(p_ws uuid, p_table text, p_data jsonb)
returns boolean language sql stable security definer set search_path = public as $$
  select case
    when p_table = 'contacts' then public.is_lead_stage(p_data ->> 'stage')
    when p_table in ('meetings', 'followups') then exists (
      select 1 from public.records c
      where c.workspace_id = p_ws and c.table_name = 'contacts'
        and c.id::text = p_data ->> 'contact' and public.is_lead_stage(c.data ->> 'stage'))
    else false
  end;
$$;

drop policy if exists "team reads records" on public.records;
create policy "team reads records" on public.records
  for select to authenticated using (
    public.my_role(workspace_id) in ('owner', 'member')
    or (public.my_role(workspace_id) = 'sales' and public.sales_sees(workspace_id, table_name, data)));

drop policy if exists "team writes records" on public.records;
create policy "team writes records" on public.records
  for insert to authenticated with check (
    public.my_role(workspace_id) in ('owner', 'member')
    or (public.my_role(workspace_id) = 'sales' and table_name in ('contacts', 'meetings', 'followups')));

drop policy if exists "team updates records" on public.records;
create policy "team updates records" on public.records
  for update to authenticated using (
    public.my_role(workspace_id) in ('owner', 'member')
    or (public.my_role(workspace_id) = 'sales' and public.sales_sees(workspace_id, table_name, data)))
  with check (
    public.my_role(workspace_id) in ('owner', 'member')
    or (public.my_role(workspace_id) = 'sales' and table_name in ('contacts', 'meetings', 'followups')));

-- מחיקה: רק בעל העסק
drop policy if exists "team deletes records" on public.records;
create policy "team deletes records" on public.records
  for delete to authenticated using (public.my_role(workspace_id) = 'owner');

-- גישה דרך ה-API (למקרה שבפרויקט כבויה ההרשאה האוטומטית לטבלאות חדשות). השורות עצמן מוגנות ב-RLS למעלה.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.workspaces, public.members, public.records, public.public_tables to authenticated;
grant insert on public.records to anon;
grant select on public.public_tables to anon;
grant execute on function public.my_role(uuid), public.create_workspace(text), public.sales_sees(uuid, text, jsonb), public.is_lead_stage(text) to authenticated;

-- המערכת יושבת באותו פרויקט Supabase של ה-CRM, ולכן כל משתמשי ה-CRM יכולים להתחבר.
-- רק הכניסה הראשונה אי פעם יוצרת את העסק. מי שלא נוסף לצוות לא יוצר עסק משלו.
create or replace function public.create_workspace(p_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  if auth.jwt() ->> 'email' is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.workspaces) then raise exception 'no access'; end if;
  insert into public.workspaces (name) values (left(p_name, 120)) returning id into new_id;
  insert into public.members (workspace_id, email, role) values (new_id, lower(auth.jwt() ->> 'email'), 'owner');
  return new_id;
end;
$$;
grant execute on function public.create_workspace(text) to authenticated;

-- השוואת מיילים בלי תלות באותיות גדולות וקטנות
create or replace function public.my_role(ws uuid)
returns text language sql stable security definer set search_path = public as $$
  select role from public.members where workspace_id = ws and lower(email) = lower(auth.jwt() ->> 'email');
$$;
