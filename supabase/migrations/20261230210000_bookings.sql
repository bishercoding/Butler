-- Shared accounts, bookings, office work, absences and reviews.
-- People never write to tables directly. They call these functions, and each
-- function checks who is asking and applies the booking rules.

alter table public.settings add column demo_mode boolean not null default true;
alter table public.id_checks add constraint one_check_per_customer unique (customer_id);

-- Helpers -------------------------------------------------------------------

create function private.kuwait_today() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Kuwait')::date $$;

create function private.moment(p_date date, p_time time) returns timestamptz
language sql immutable set search_path = '' as $$ select (p_date + p_time) at time zone 'Asia/Kuwait' $$;

create function private.require_staff() returns void
language plpgsql stable set search_path = '' as $$
begin
  if not private.is_staff() then raise exception 'Only for office staff' using errcode = '42501'; end if;
end $$;

create function private.fail(p_reason text) returns jsonb
language sql immutable set search_path = '' as $$ select jsonb_build_object('ok', false, 'reason', p_reason) $$;

create function private.id_approved(p_customer uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.id_checks where customer_id = p_customer and status = 'approved')
$$;

-- The days of a new booking: work days in a row, then a rest day after a week.
create function private.new_days(p_start date, p_work integer, p_rest boolean) returns table (date date, kind text)
language sql immutable set search_path = '' as $$
  select p_start + i, case when i < p_work then 'work' else 'rest' end
  from generate_series(0, p_work - 1 + p_rest::integer) as i
$$;

-- Why a butler cannot work these days, or null. Call it with the butler locked.
create function private.days_problem(p_butler text, p_start date, p_work integer, p_rest boolean, p_ignore uuid)
returns text language plpgsql stable set search_path = '' as $$
begin
  if exists (
    select 1 from private.new_days(p_start, p_work, p_rest) n
    join public.booking_days d on d.date = n.date and d.butler_id = p_butler
    where d.booking_id is distinct from p_ignore
  ) then return 'taken'; end if;

  if exists (
    select 1 from public.blocked_dates b
    where b.butler_id = p_butler and b.date between p_start and p_start + p_work - 1
  ) then return 'butler-away'; end if;

  if exists (
    with work as (
      select d.date from public.booking_days d
      where d.butler_id = p_butler and d.kind = 'work' and d.booking_id is distinct from p_ignore
        and d.date between p_start - 7 and p_start + p_work + 7
      union select n.date from private.new_days(p_start, p_work, false) n
    ), runs as (select date, date - (row_number() over (order by date))::integer as run from work)
    select 1 from runs group by run
    having count(*) > 6 and bool_or(date between p_start and p_start + p_work - 1)
  ) then return 'too-many-days'; end if;
  return null;
end $$;

-- Whether a booking may start then: a known start time, not too soon or too far.
create function private.start_problem(p_start date, p_time text, p_asked_at timestamptz) returns text
language plpgsql stable set search_path = '' as $$
declare s public.settings;
begin
  select * into s from public.settings;
  if p_start is null or p_time is null or not p_time = any (s.start_times) then return 'invalid'; end if;
  if private.moment(p_start, p_time::time) < p_asked_at + make_interval(hours => s.min_hours_before_start) then return 'too-soon'; end if;
  if p_start > private.kuwait_today() + s.max_days_ahead then return 'too-far'; end if;
  return null;
end $$;

create function private.lock_butler(p_butler text) returns boolean
language plpgsql set search_path = '' as $$
begin
  perform 1 from public.butlers where id = p_butler and active for update;
  if not found then return false; end if;
  -- Holds that have ended give the dates back.
  delete from public.bookings where status = 'held' and hold_ends_at <= now() and butler_id = p_butler;
  return true;
end $$;

create function private.new_number() returns text
language plpgsql set search_path = '' as $$
declare n text;
begin
  loop
    n := 'BTL-' || lpad(floor(random() * 1000000)::integer::text, 6, '0');
    exit when not exists (select 1 from public.bookings where number = n);
  end loop;
  return n;
end $$;

create function private.booking_end(p_booking uuid) returns timestamptz
language sql stable set search_path = '' as $$
  select private.moment(max(d.date), min(b.start_time)) + interval '8 hours'
  from public.booking_days d join public.bookings b on b.id = d.booking_id
  where d.booking_id = p_booking and d.kind = 'work'
$$;

create function private.booking_json(b public.bookings) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', b.id, 'number', b.number, 'customerName', c.name, 'customerPhone', c.phone,
    'butlerId', b.butler_id, 'type', b.type, 'start', b.start_date, 'time', to_char(b.start_time, 'HH24:MI'),
    'taskIds', coalesce((select jsonb_agg(task_id order by task_id) from public.booking_tasks where booking_id = b.id), '[]'),
    'notes', b.notes, 'address', b.address, 'status', b.status, 'payment', b.payment_status,
    'priceFils', b.price_fils, 'freeCancelHours', b.free_cancel_hours,
    'days', coalesce((select jsonb_agg(jsonb_build_object('butlerId', d.butler_id, 'date', d.date, 'kind', d.kind) order by d.date)
      from public.booking_days d where d.booking_id = b.id), '[]'),
    'overtime', coalesce((select jsonb_agg(jsonb_build_object('date', o.date, 'hours', o.hours, 'priceFils', o.price_fils) order by o.date)
      from public.overtime o where o.booking_id = b.id), '[]'),
    'absentFrom', (select a.from_date from public.absences a where a.booking_id = b.id and a.choice is null order by a.created_at desc limit 1),
    'butlerPhone', (select company_phone from public.butlers where id = b.butler_id),
    'stars', (select stars from public.reviews where booking_id = b.id)
  ) from public.customers c where c.id = b.customer_id
$$;

-- Everyone ------------------------------------------------------------------

-- Which days are taken. It does not say by whom.
create function public.busy_days() returns table (butler_id text, date date, kind text)
language sql stable security definer set search_path = '' as $$
  select d.butler_id, d.date, d.kind from public.booking_days d join public.bookings b on b.id = d.booking_id
  where d.date >= private.kuwait_today() - 31 and (b.status <> 'held' or b.hold_ends_at > now())
$$;

-- Customers -----------------------------------------------------------------

create function public.my_account() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', c.name, 'phone', c.phone, 'idStatus', i.status, 'idReason', i.reason)
  from public.customers c left join public.id_checks i on i.customer_id = c.id where c.id = (select auth.uid())
$$;

create function public.save_customer(p_name text, p_phone text, p_language text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in' using errcode = '42501'; end if;
  insert into public.customers (id, name, phone, language) values (auth.uid(), btrim(p_name), p_phone, p_language)
  on conflict (id) do update set name = excluded.name, phone = excluded.phone, language = excluded.language;
end $$;

create function public.send_sample_id() returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.id_checks (customer_id) select id from public.customers where id = auth.uid()
  on conflict (customer_id) do update set status = 'waiting', reason = null, checked_by = null, checked_at = null
    where public.id_checks.status = 'rejected';
end $$;

create function public.hold_dates(p_butler text, p_type text, p_start date, p_time text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid(); s public.settings; h public.bookings; problem text;
  work integer := case p_type when 'week' then 6 when 'day' then 1 end;
begin
  if me is null or not private.id_approved(me) then return private.fail('not-allowed'); end if;
  if work is null then return private.fail('invalid'); end if;
  if not private.lock_butler(p_butler) then return private.fail('invalid'); end if;
  select * into s from public.settings;

  -- Coming back to the summary keeps the same end time.
  select * into h from public.bookings
  where customer_id = me and status = 'held' and butler_id = p_butler and type = p_type and start_date = p_start;
  if found then return jsonb_build_object('ok', true, 'id', h.id, 'endsAt', h.hold_ends_at); end if;

  delete from public.bookings where customer_id = me and status = 'held';
  if (select count(*) from public.bookings where customer_id = me and status in ('confirmed', 'needs-choice')
      and start_date >= private.kuwait_today()) >= 5 then return private.fail('too-many-bookings'); end if;

  problem := coalesce(private.start_problem(p_start, p_time, now()), private.days_problem(p_butler, p_start, work, p_type = 'week', null));
  if problem is not null then return private.fail(problem); end if;

  insert into public.bookings (number, customer_id, butler_id, type, start_date, start_time, hold_ends_at, price_fils, free_cancel_hours)
  values (private.new_number(), me, p_butler, p_type, p_start, p_time::time, now() + make_interval(mins => s.hold_minutes),
    case p_type when 'week' then s.week_price_fils else s.day_price_fils end, s.free_cancel_hours)
  returning * into h;
  insert into public.booking_days (booking_id, butler_id, date, kind)
    select h.id, p_butler, n.date, n.kind from private.new_days(p_start, work, p_type = 'week') n;
  return jsonb_build_object('ok', true, 'id', h.id, 'endsAt', h.hold_ends_at);
exception when unique_violation then return private.fail('taken');
end $$;

create function public.release_hold() returns void
language sql security definer set search_path = '' as $$
  delete from public.bookings where customer_id = (select auth.uid()) and status = 'held'
$$;

create function public.confirm_booking(p_id uuid, p_time text, p_tasks text[], p_notes text, p_address jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings; clean jsonb; field text;
begin
  select * into b from public.bookings where id = p_id and customer_id = auth.uid() for update;
  if not found then return private.fail('hold-ended'); end if;
  -- A second press gets the same booking back.
  if b.status = 'confirmed' then return jsonb_build_object('ok', true, 'number', b.number); end if;
  if b.status <> 'held' or b.hold_ends_at <= now() then return private.fail('hold-ended'); end if;
  if not private.id_approved(b.customer_id) then return private.fail('not-allowed'); end if;
  if private.start_problem(b.start_date, p_time, b.created_at) is not null then return private.fail('invalid'); end if;
  if exists (select unnest(p_tasks) except select task_id from public.butler_tasks where butler_id = b.butler_id) then return private.fail('invalid'); end if;
  if cardinality(coalesce(p_tasks, '{}')) = 0 and btrim(coalesce(p_notes, '')) = '' then return private.fail('invalid'); end if;

  if p_address ->> 'governorate' not in ('capital', 'hawalli', 'farwaniya', 'ahmadi', 'jahra', 'mubarak')
    or p_address ->> 'governorate' is null then return private.fail('invalid'); end if;
  foreach field in array array['area', 'block', 'street', 'building'] loop
    if char_length(btrim(coalesce(p_address ->> field, ''))) not between 1 and 80 then return private.fail('invalid'); end if;
  end loop;
  clean := jsonb_build_object('governorate', p_address ->> 'governorate', 'area', btrim(p_address ->> 'area'),
    'block', btrim(p_address ->> 'block'), 'street', btrim(p_address ->> 'street'), 'building', btrim(p_address ->> 'building'),
    'directions', left(btrim(coalesce(p_address ->> 'directions', '')), 500));

  update public.bookings set status = 'confirmed', confirmed_at = now(), hold_ends_at = null, start_time = p_time::time,
    notes = left(btrim(coalesce(p_notes, '')), 500), address = clean where id = b.id;
  insert into public.booking_tasks (booking_id, task_id) select distinct b.id, t from unnest(p_tasks) t;
  return jsonb_build_object('ok', true, 'number', b.number);
end $$;

create function public.my_bookings() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'hold', (select jsonb_build_object('id', b.id, 'butlerId', b.butler_id, 'type', b.type, 'start', b.start_date, 'endsAt', b.hold_ends_at)
      from public.bookings b where b.customer_id = (select auth.uid()) and b.status = 'held' limit 1),
    'bookings', coalesce((select jsonb_agg(private.booking_json(b)) from public.bookings b
      where b.customer_id = (select auth.uid()) and b.status <> 'held'), '[]'))
$$;

create function private.cancel(b public.bookings) returns jsonb
language plpgsql set search_path = '' as $$
declare late boolean;
begin
  if b.status not in ('confirmed', 'needs-choice') then return private.fail('invalid'); end if;
  if private.moment(b.start_date, b.start_time) <= now() then return private.fail('started'); end if;
  -- It is always free when the butler cannot come.
  late := b.status = 'confirmed' and now() > private.moment(b.start_date, b.start_time) - make_interval(hours => b.free_cancel_hours);
  delete from public.booking_days where booking_id = b.id;
  update public.bookings set status = case when late then 'cancelled-late' else 'cancelled' end,
    price_fils = case when late then price_fils else 0 end where id = b.id;
  update public.absences set choice = 'cancel', chosen_at = now() where booking_id = b.id and choice is null;
  return jsonb_build_object('ok', true, 'late', late);
end $$;

create function public.cancel_booking(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  select * into b from public.bookings where id = p_id and customer_id = auth.uid() for update;
  if not found then return private.fail('invalid'); end if;
  return private.cancel(b);
end $$;

-- An absent butler ----------------------------------------------------------

create function public.replacements(p_id uuid) returns setof text
language plpgsql stable security definer set search_path = '' as $$
declare b public.bookings; from_day date; work integer;
begin
  select * into b from public.bookings where id = p_id and customer_id = auth.uid() and status = 'needs-choice';
  if not found then return; end if;
  select a.from_date into from_day from public.absences a where a.booking_id = b.id and a.choice is null;
  select count(*) into work from public.booking_days d where d.booking_id = b.id and d.kind = 'work' and d.date >= from_day;
  return query select o.id from public.butlers o where o.active and o.id <> b.butler_id
    and not exists (select task_id from public.booking_tasks where booking_id = b.id
      except select task_id from public.butler_tasks where butler_id = o.id)
    and private.days_problem(o.id, from_day, work, b.type = 'week', b.id) is null
  order by o.sort_order;
end $$;

create function public.choose_after_absence(p_id uuid, p_choice text, p_butler text, p_start date) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings; from_day date; work integer; total integer; problem text; target text; first_day date;
begin
  select * into b from public.bookings where id = p_id and customer_id = auth.uid() and status = 'needs-choice' for update;
  if not found then return private.fail('invalid'); end if;
  select a.from_date into from_day from public.absences a where a.booking_id = b.id and a.choice is null;
  select count(*) filter (where d.date >= from_day), count(*) into work, total
    from public.booking_days d where d.booking_id = b.id and d.kind = 'work';

  if p_choice = 'cancel' then
    if from_day = b.start_date then
      delete from public.booking_days where booking_id = b.id;
      update public.bookings set status = 'cancelled', price_fils = 0 where id = b.id;
    else
      -- Only the days that were worked are paid.
      delete from public.booking_days where booking_id = b.id and date >= from_day;
      update public.bookings set status = 'confirmed', price_fils = round(price_fils::numeric * (total - work) / total) where id = b.id;
    end if;
  elsif p_choice in ('replacement', 'new-dates') then
    target := case p_choice when 'replacement' then p_butler else b.butler_id end;
    first_day := case p_choice when 'replacement' then from_day else p_start end;
    if target is null or first_day is null or not private.lock_butler(target) then return private.fail('invalid'); end if;
    if p_choice = 'replacement' and not exists (select 1 from public.replacements(p_id) r where r = target) then return private.fail('taken'); end if;
    if p_choice = 'new-dates' then
      if first_day <= from_day then return private.fail('invalid'); end if;
      problem := coalesce(private.start_problem(first_day, to_char(b.start_time, 'HH24:MI'), now()),
        private.days_problem(target, first_day, work, b.type = 'week', b.id));
      if problem is not null then return private.fail(problem); end if;
    end if;
    delete from public.booking_days where booking_id = b.id and date >= from_day;
    insert into public.booking_days (booking_id, butler_id, date, kind)
      select b.id, target, n.date, n.kind from private.new_days(first_day, work, b.type = 'week') n;
    update public.bookings set status = 'confirmed',
      butler_id = case when from_day = b.start_date then target else butler_id end,
      start_date = case when from_day = b.start_date then first_day else start_date end where id = b.id;
  else return private.fail('invalid');
  end if;

  update public.absences set choice = p_choice, chosen_at = now(),
    replacement_id = case p_choice when 'replacement' then p_butler end where booking_id = b.id and choice is null;
  return jsonb_build_object('ok', true);
exception when unique_violation then return private.fail('taken');
end $$;

create function public.add_review(p_id uuid, p_stars integer, p_comment text) returns jsonb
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
  insert into public.reviews (butler_id, booking_id, author_en, author_ar, stars, comment_en, comment_ar)
  values (b.butler_id, b.id, author, author, p_stars, left(btrim(coalesce(p_comment, '')), 500), left(btrim(coalesce(p_comment, '')), 500));
  return jsonb_build_object('ok', true);
exception when unique_violation then return private.fail('already');
end $$;

-- Only while settings.demo_mode is on ----------------------------------------

create function public.demo_decide_id(p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not (select demo_mode from public.settings) or p_status not in ('approved', 'rejected') then return; end if;
  update public.id_checks set status = p_status, reason = null, checked_at = now() where customer_id = auth.uid();
end $$;

-- Moves the visitor's own booking to the past, to try extra hours and reviews.
create function public.demo_finish_booking(p_id uuid) returns jsonb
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
  update public.bookings set start_date = start_date - shift where id = b.id;
  return jsonb_build_object('ok', true);
exception when unique_violation then return private.fail('taken');
end $$;

-- Office --------------------------------------------------------------------

create function public.office_bookings() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_staff();
  return coalesce((select jsonb_agg(private.booking_json(b)) from public.bookings b
    where b.status <> 'held' or b.hold_ends_at > now()), '[]');
end $$;

create function public.office_save_overtime(p_id uuid, p_date date, p_hours integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  perform private.require_staff();
  select * into b from public.bookings where id = p_id and status in ('confirmed', 'needs-choice');
  if not found or not exists (select 1 from public.booking_days where booking_id = p_id and date = p_date and kind = 'work')
    or private.moment(p_date, b.start_time) + interval '8 hours' > now() then return private.fail('wrong-day'); end if;
  if p_hours is null or p_hours < 0 then return private.fail('wrong-hours'); end if;
  if p_hours > 2 then return private.fail('too-many-hours'); end if;
  if p_hours = 0 then
    delete from public.overtime where booking_id = p_id and date = p_date;
  else
    insert into public.overtime (booking_id, date, hours, price_fils)
      select p_id, p_date, p_hours, p_hours * overtime_hour_fils from public.settings
    on conflict (booking_id, date) do update set hours = excluded.hours, price_fils = excluded.price_fils;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create function public.office_cancel_booking(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  perform private.require_staff();
  select * into b from public.bookings where id = p_id for update;
  if not found then return private.fail('invalid'); end if;
  return private.cancel(b);
end $$;

create function public.office_mark_absent(p_id uuid, p_from date) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_staff();
  perform 1 from public.bookings where id = p_id and status = 'confirmed' for update;
  if not found or p_from < private.kuwait_today()
    or not exists (select 1 from public.booking_days where booking_id = p_id and date = p_from and kind = 'work')
    then return private.fail('invalid'); end if;
  insert into public.absences (booking_id, from_date) values (p_id, p_from);
  update public.bookings set status = 'needs-choice' where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

create function public.office_people() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_staff();
  return jsonb_build_object(
    'butlers', (select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'nameEn', b.name_en, 'nameAr', b.name_ar, 'bioEn', b.bio_en,
        'bioAr', b.bio_ar, 'gender', b.gender, 'languages', b.languages, 'years', b.years_of_experience, 'photo', b.photo_path,
        'phone', b.company_phone, 'active', b.active, 'plate', c.plate_number, 'insuranceEndsOn', c.insurance_ends_on,
        'taskIds', (select coalesce(jsonb_agg(task_id), '[]') from public.butler_tasks where butler_id = b.id),
        'daysOff', (select coalesce(jsonb_agg(jsonb_build_object('date', o.date, 'reason', o.reason) order by o.date), '[]')
          from public.blocked_dates o where o.butler_id = b.id and o.date >= private.kuwait_today())) order by b.sort_order, b.id), '[]')
      from public.butlers b left join public.cars c on c.butler_id = b.id),
    'ids', (select coalesce(jsonb_agg(jsonb_build_object('customerId', i.customer_id, 'name', c.name, 'phone', c.phone,
        'status', i.status, 'reason', i.reason, 'sentAt', i.updated_at) order by i.updated_at desc), '[]')
      from public.id_checks i join public.customers c on c.id = i.customer_id),
    'reviews', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'butlerId', r.butler_id, 'author', r.author_en, 'stars', r.stars,
        'comment', r.comment_en, 'hidden', r.hidden) order by r.created_at desc), '[]') from public.reviews r));
end $$;

create function public.office_decide_id(p_customer uuid, p_status text, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_staff();
  update public.id_checks set status = p_status, reason = case p_status when 'rejected' then nullif(left(btrim(p_reason), 200), '') end,
    checked_by = auth.uid(), checked_at = now() where customer_id = p_customer;
end $$;

create function public.office_save_butler(p_id text, p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare target text := p_id; base text;
begin
  perform private.require_staff();
  if target is null then
    base := coalesce(nullif(trim(both '-' from regexp_replace(lower(p ->> 'nameEn'), '[^a-z0-9]+', '-', 'g')), ''), 'butler');
    target := left(base, 32);
    while exists (select 1 from public.butlers where id = target) loop
      target := left(base, 32) || '-' || floor(random() * 9000 + 1000)::integer;
    end loop;
    insert into public.butlers (id, name_en, name_ar, bio_en, bio_ar, gender, languages, years_of_experience, sort_order)
    values (target, btrim(p ->> 'nameEn'), btrim(p ->> 'nameAr'), '', '', p ->> 'gender', array['en'], 0,
      (select coalesce(max(sort_order), 0) + 1 from public.butlers));
  end if;
  update public.butlers set name_en = btrim(p ->> 'nameEn'), name_ar = btrim(p ->> 'nameAr'), bio_en = btrim(p ->> 'bioEn'),
    bio_ar = btrim(p ->> 'bioAr'), gender = p ->> 'gender', years_of_experience = (p ->> 'years')::integer,
    languages = array(select jsonb_array_elements_text(p -> 'languages')), company_phone = nullif(p ->> 'phone', ''),
    active = (p ->> 'active')::boolean, photo_path = coalesce(p ->> 'photo', photo_path) where id = target;
  delete from public.butler_tasks where butler_id = target;
  insert into public.butler_tasks (butler_id, task_id) select target, jsonb_array_elements_text(p -> 'taskIds');
  delete from public.cars where butler_id = target;
  if nullif(btrim(p ->> 'plate'), '') is not null then
    insert into public.cars (plate_number, butler_id, insurance_ends_on)
    values (btrim(p ->> 'plate'), target, nullif(p ->> 'insuranceEndsOn', '')::date);
  end if;
  return target;
end $$;

create function public.office_set_day_off(p_butler text, p_date date, p_off boolean, p_reason text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_staff();
  if not p_off then
    delete from public.blocked_dates where butler_id = p_butler and date = p_date;
    return jsonb_build_object('ok', true);
  end if;
  if not private.lock_butler(p_butler) then return private.fail('invalid'); end if;
  if exists (select 1 from public.booking_days where butler_id = p_butler and date = p_date and kind = 'work') then return private.fail('booked'); end if;
  insert into public.blocked_dates (butler_id, date, reason) values (p_butler, p_date, nullif(left(btrim(p_reason), 200), ''))
  on conflict (butler_id, date) do update set reason = excluded.reason;
  return jsonb_build_object('ok', true);
end $$;

create function public.office_save_settings(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare item jsonb;
begin
  perform private.require_staff();
  update public.settings set day_price_fils = (p ->> 'dayPriceFils')::integer, week_price_fils = (p ->> 'weekPriceFils')::integer,
    overtime_hour_fils = (p ->> 'overtimeHourFils')::integer, prices_are_samples = (p ->> 'pricesAreSamples')::boolean,
    start_times = array(select jsonb_array_elements_text(p -> 'startTimes') order by 1), max_days_ahead = (p ->> 'maxDaysAhead')::integer,
    min_hours_before_start = (p ->> 'minHoursBeforeStart')::integer, free_cancel_hours = (p ->> 'freeCancelHours')::integer,
    hold_minutes = (p ->> 'holdMinutes')::integer, office_phone = nullif(p ->> 'officePhone', '') where id;
  for item in select * from jsonb_array_elements(p -> 'tasks') loop
    update public.tasks set name_en = btrim(item ->> 'en'), name_ar = btrim(item ->> 'ar') where id = item ->> 'id';
  end loop;
end $$;

create function public.office_hide_review(p_id uuid, p_hidden boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_staff();
  update public.reviews set hidden = p_hidden where id = p_id;
end $$;

-- Who may call what -----------------------------------------------------------

do $$
declare f record;
begin
  for f in select p.oid::regprocedure as name, n.nspname as schema, p.proname
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private') and p.proname <> 'is_staff'
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.name);
    if f.schema = 'public' and f.proname <> 'set_updated_at' then
      execute format('grant execute on function %s to authenticated', f.name);
    end if;
  end loop;
end $$;
grant execute on function public.busy_days() to anon;

-- Photos of butlers. Everyone can see them; only staff can add them. ---------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('butler-photos', 'butler-photos', true, 3145728, array['image/jpeg', 'image/png', 'image/webp']);
create policy "Staff can add butler photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'butler-photos' and (select private.is_staff()));
