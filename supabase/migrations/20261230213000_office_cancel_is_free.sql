-- When the office cancels, the customer never pays, however late it is.
create or replace function public.office_cancel_booking(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  perform private.require_staff();
  select * into b from public.bookings where id = p_id for update;
  if not found then return private.fail('invalid'); end if;
  b.free_cancel_hours := 0;
  return private.cancel(b);
end $$;
