-- The office team. Only the owner adds people here, in the Supabase dashboard
-- or with a migration. Having an account is not enough: without a row in
-- public.staff, a person is not office staff.

grant select on public.staff to authenticated;

create policy "Staff can see their own entry" on public.staff
  for select to authenticated using (user_id = (select auth.uid()));

-- For access rules on other tables. It is kept out of the public API.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()));
$$;
revoke execute on function private.is_staff() from public, anon;
grant execute on function private.is_staff() to authenticated;
