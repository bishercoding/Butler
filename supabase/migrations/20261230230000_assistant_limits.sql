-- Limits for the AI booking helper, so nobody can run up the bill.
-- "visitor" is a scrambled code that changes every day, not an IP address.
create table private.assistant_use (
  day date not null,
  visitor text not null check (char_length(visitor) between 1 and 64),
  uses integer not null default 1,
  primary key (day, visitor)
);
alter table private.assistant_use enable row level security;

-- Counts one request. Returns false when the visitor or the whole site has used up the day.
create function public.use_assistant(p_visitor text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare today date := private.kuwait_today(); mine integer; everyone integer;
begin
  delete from private.assistant_use where day < today;
  select coalesce(sum(uses), 0) into everyone from private.assistant_use where day = today;
  if everyone >= 300 then return false; end if;
  insert into private.assistant_use (day, visitor) values (today, p_visitor)
  on conflict (day, visitor) do update set uses = private.assistant_use.uses + 1
  returning uses into mine;
  return mine <= 20;
end $$;
revoke execute on function public.use_assistant(text) from public;
grant execute on function public.use_assistant(text) to anon, authenticated;
