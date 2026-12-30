-- Every butler does every task. Waiting in line is a new one.
insert into public.tasks (id, name_en, name_ar, sort_order)
values ('queue', 'Waiting in line', 'الانتظار في الدور', 7)
on conflict (id) do nothing;

insert into public.butler_tasks (butler_id, task_id)
select b.id, t.id from public.butlers b cross join public.tasks t
on conflict do nothing;

-- Also for butlers added later.
create function private.give_all_tasks() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.butler_tasks (butler_id, task_id) select new.id, t.id from public.tasks t on conflict do nothing;
  return new;
end $$;
revoke execute on function private.give_all_tasks() from public, anon, authenticated;
create trigger give_all_tasks after insert on public.butlers
  for each row execute function private.give_all_tasks();
