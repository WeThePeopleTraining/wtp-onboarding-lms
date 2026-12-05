-- We The People LMS on Supabase. One JSON document per path, same layout as the Claude version:
-- lms/catalog (admins only; holds invite and reset codes), lms/public (catalog copy without codes, kept by trigger),
-- lms/outbox, lms/adminlog, enrollments/<id>, docs/<id>
create table if not exists public.kv (
  path text primary key,
  coll text generated always as (split_part(path, '/', 1)) stored,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create index if not exists kv_coll on public.kv (coll);
alter table public.kv enable row level security;
alter publication supabase_realtime add table public.kv;

-- The signed-in person's active LMS user record (catalog users[].acct = auth uid)
create or replace function public.lms_me() returns jsonb language sql stable security definer set search_path = public as $$
  select u from public.kv, jsonb_array_elements(data->'users') u
  where path = 'lms/catalog' and u->>'acct' = auth.uid()::text
    and coalesce((u->>'active')::boolean, false) and not coalesce((u->>'pending')::boolean, false)
  limit 1 $$;
create or replace function public.lms_is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.lms_me()->>'role' = 'admin', false) $$;
create or replace function public.lms_leads(p_uid text) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.lms_me()->>'role' = 'manager', false) and exists (
    select 1 from public.kv c, jsonb_array_elements(c.data->'users') u
    where c.path = 'lms/catalog' and u->>'id' = p_uid and (public.lms_me()->'team') ? (u->>'cohort')) $$;
-- Account state for the sign-in screen (works for pending or inactive people too)
create or replace function public.lms_status() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'org', (select data->'settings'->>'org' from public.kv where path = 'lms/catalog'),
    'me', (select u - 'invite' - 'resetCode' from public.kv, jsonb_array_elements(data->'users') u
           where path = 'lms/catalog' and u->>'acct' = auth.uid()::text limit 1)) $$;
grant execute on function public.lms_status() to anon, authenticated;

-- Keep lms/public in step with lms/catalog, minus the secret codes
create or replace function public.kv_mirror() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.path = 'lms/catalog' then
    insert into public.kv (path, data, updated_at)
    values ('lms/public', jsonb_set(new.data, '{users}', coalesce((select jsonb_agg(u - 'invite' - 'resetCode') from jsonb_array_elements(new.data->'users') u), '[]'::jsonb)), now())
    on conflict (path) do update set data = excluded.data, updated_at = now();
  end if;
  return new;
end $$;
drop trigger if exists kv_mirror on public.kv;
create trigger kv_mirror after insert or update on public.kv for each row execute function public.kv_mirror();

-- Read rules
create policy kv_read on public.kv for select to authenticated using (
  public.lms_is_admin()
  or (public.lms_me() is not null and (
       path = 'lms/public' or coll = 'docs'
       or (coll = 'enrollments' and (data->>'uid' = public.lms_me()->>'id' or public.lms_leads(data->>'uid'))))));
-- Write rules: admins anything; learners only their own enrollments
create policy kv_admin_all on public.kv for all to authenticated using (public.lms_is_admin()) with check (public.lms_is_admin() and path <> 'lms/public');
create policy kv_own_enr_ins on public.kv for insert to authenticated
  with check (coll = 'enrollments' and data->>'uid' = public.lms_me()->>'id');
create policy kv_own_enr_upd on public.kv for update to authenticated
  using (coll = 'enrollments' and data->>'uid' = public.lms_me()->>'id')
  with check (coll = 'enrollments' and data->>'uid' = public.lms_me()->>'id');
-- Members append to the outbox and activity log through this function only (they can't read either)
create or replace function public.lms_append(p_path text, p_items jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if public.lms_me() is null or p_path not in ('lms/outbox', 'lms/adminlog') or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 20 then
    raise exception 'not allowed'; end if;
  insert into public.kv (path, data) values (p_path, jsonb_build_object('items', p_items))
  on conflict (path) do update set data = jsonb_build_object('items', (
    select coalesce(jsonb_agg(x), '[]'::jsonb) from (select x from jsonb_array_elements(p_items || coalesce(kv.data->'items', '[]'::jsonb)) x limit 300) t)), updated_at = now();
end $$;
grant execute on function public.lms_append(text, jsonb) to authenticated;

-- Uploaded course files. Public URLs with random names; only admins upload or delete.
insert into storage.buckets (id, name, public) values ('files', 'files', true) on conflict do nothing;
create policy files_admin_ins on storage.objects for insert to authenticated with check (bucket_id = 'files' and public.lms_is_admin());
create policy files_admin_del on storage.objects for delete to authenticated using (bucket_id = 'files' and public.lms_is_admin());

-- Applied after the security check: helpers callable only by signed-in people; the trigger function not callable at all
revoke execute on function public.kv_mirror() from public, anon, authenticated;
revoke execute on function public.lms_me(), public.lms_is_admin(), public.lms_leads(text), public.lms_status(), public.lms_append(text, jsonb) from public, anon;
grant execute on function public.lms_me(), public.lms_is_admin(), public.lms_leads(text), public.lms_status(), public.lms_append(text, jsonb) to authenticated;
