-- Security finding F-001: with the demo's "Skip to the end", anyone could invent
-- a finished booking and publish a review. Reviews of skipped bookings are now
-- hidden from the website until the office decides to show them.
alter table public.bookings add column skipped_in_demo boolean not null default false;

create or replace function public.demo_finish_booking(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings; shift integer; days jsonb;
begin
  if not (select demo_mode from public.settings) then return private.fail('invalid'); end if;
  select * into b from public.bookings where id = p_id and customer_id = auth.uid() and status = 'confirmed' for update;
  if not found then return private.fail('invalid'); end if;
  select max(date) - (private.kuwait_today() - 1) into shift from public.booking_days where booking_id = b.id and kind = 'work';
  if shift <= 0 then return jsonb_build_object('ok', true); end if;
  select jsonb_agg(to_jsonb(d)) into days from public.booking_days d where booking_id = b.id;
  delete from public.booking_days where booking_id = b.id;
  insert into public.booking_days (booking_id, butler_id, date, kind)
    select b.id, x.butler_id, x.date - shift, x.kind from jsonb_to_recordset(days) as x (butler_id text, date date, kind text);
  update public.bookings set start_date = start_date - shift, skipped_in_demo = true where id = b.id;
  return jsonb_build_object('ok', true);
exception when unique_violation then return private.fail('taken');
end $$;

create or replace function public.add_review(p_id uuid, p_stars integer, p_comment text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings; ended timestamptz; author text;
begin
  select * into b from public.bookings where id = p_id and customer_id = auth.uid() and status = 'confirmed';
  if not found or p_stars is null or p_stars not between 1 and 5 then return private.fail('invalid'); end if;
  ended := private.booking_end(b.id);
  if ended is null or ended > now() then return private.fail('not-finished'); end if;
  if ended < now() - interval '14 days' then return private.fail('too-late'); end if;
  -- Only the first name is shown.
  select split_part(name, ' ', 1) into author from public.customers where id = b.customer_id;
  insert into public.reviews (butler_id, booking_id, author_en, author_ar, stars, comment_en, comment_ar, hidden)
  values (b.butler_id, b.id, author, author, p_stars, left(btrim(coalesce(p_comment, '')), 500), left(btrim(coalesce(p_comment, '')), 500), b.skipped_in_demo);
  return jsonb_build_object('ok', true);
exception when unique_violation then return private.fail('already');
end $$;
