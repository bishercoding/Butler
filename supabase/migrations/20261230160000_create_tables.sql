-- Butler: all tables for the shared demo.
-- Money is in fils (1 KWD = 1,000 fils). Dates are calendar days in Kuwait.
-- Every table has row level security. Without a policy and a grant, the
-- website's public key cannot read or change anything.

-- New tables and functions are closed until a migration opens them.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Butlers -------------------------------------------------------------------

create table public.butlers (
  id text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  name_en text not null check (name_en <> ''),
  name_ar text not null check (name_ar <> ''),
  bio_en text not null,
  bio_ar text not null,
  gender text not null check (gender in ('man', 'woman')),
  languages text[] not null check (languages <@ array['ar', 'en', 'fr', 'hi', 'tl', 'ur'] and cardinality(languages) > 0),
  years_of_experience integer not null check (years_of_experience between 0 and 60),
  photo_path text,
  -- Not public. Customers get it with a confirmed booking.
  company_phone text check (company_phone ~ '^[0-9]{8}$'),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tasks (
  id text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  name_en text not null check (name_en <> ''),
  name_ar text not null check (name_ar <> ''),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.butler_tasks (
  butler_id text not null references public.butlers on update cascade on delete cascade,
  task_id text not null references public.tasks on delete cascade,
  primary key (butler_id, task_id)
);
create index on public.butler_tasks (task_id);

create table public.cars (
  id uuid primary key default gen_random_uuid(),
  plate_number text not null unique,
  butler_id text unique references public.butlers on update cascade on delete set null,
  insurance_ends_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.blocked_dates (
  butler_id text not null references public.butlers on update cascade on delete cascade,
  date date not null,
  -- Not public: it can be about someone's health.
  reason text,
  created_at timestamptz not null default now(),
  primary key (butler_id, date)
);

-- One row only.
create table public.settings (
  id boolean primary key default true check (id),
  day_price_fils integer not null check (day_price_fils >= 0),
  week_price_fils integer not null check (week_price_fils >= 0),
  overtime_hour_fils integer not null check (overtime_hour_fils >= 0),
  prices_are_samples boolean not null default true,
  start_times text[] not null check (cardinality(start_times) > 0),
  max_days_ahead integer not null check (max_days_ahead between 1 and 365),
  min_hours_before_start integer not null check (min_hours_before_start >= 0),
  free_cancel_hours integer not null check (free_cancel_hours >= 0),
  hold_minutes integer not null check (hold_minutes between 1 and 120),
  office_phone text check (office_phone ~ '^[0-9]{8}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- People --------------------------------------------------------------------

create table public.staff (
  user_id uuid primary key references auth.users on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  phone text not null check (phone ~ '^[0-9]{8}$'),
  language text not null default 'en' check (language in ('en', 'ar')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.id_checks (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers on delete cascade,
  front_path text,
  back_path text,
  status text not null default 'waiting' check (status in ('waiting', 'approved', 'rejected')),
  reason text,
  checked_by uuid references public.staff on delete set null,
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.id_checks (customer_id);
create index on public.id_checks (checked_by);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers on delete cascade,
  governorate text not null check (governorate in ('capital', 'hawalli', 'farwaniya', 'ahmadi', 'jahra', 'mubarak')),
  area text not null check (char_length(area) between 1 and 80),
  block text not null check (char_length(block) between 1 and 80),
  street text not null check (char_length(street) between 1 and 80),
  building text not null check (char_length(building) between 1 and 80),
  directions text not null default '' check (char_length(directions) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.addresses (customer_id);

-- Bookings ------------------------------------------------------------------

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  number text not null unique check (number ~ '^BTL-[0-9]{6}$'),
  customer_id uuid not null references public.customers on delete restrict,
  butler_id text not null references public.butlers on update cascade on delete restrict,
  type text not null check (type in ('day', 'week')),
  start_date date not null,
  start_time time not null,
  status text not null default 'held'
    check (status in ('held', 'expired', 'confirmed', 'needs-choice', 'cancelled', 'cancelled-late')),
  hold_ends_at timestamptz,
  payment_status text not null default 'not-collected' check (payment_status in ('not-collected', 'collected')),
  -- Copies, so a booking keeps the address, price and rule it was made with.
  address jsonb,
  notes text not null default '' check (char_length(notes) <= 500),
  price_fils integer not null check (price_fils >= 0),
  free_cancel_hours integer not null check (free_cancel_hours >= 0),
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'held' or hold_ends_at is not null)
);
create index on public.bookings (customer_id);
create index on public.bookings (butler_id, start_date);

create table public.booking_days (
  booking_id uuid not null references public.bookings on delete cascade,
  butler_id text not null references public.butlers on update cascade on delete restrict,
  date date not null,
  kind text not null check (kind in ('work', 'rest')),
  primary key (booking_id, date),
  -- The database itself refuses two bookings for one butler on one day.
  unique (butler_id, date)
);

create table public.booking_tasks (
  booking_id uuid not null references public.bookings on delete cascade,
  task_id text not null references public.tasks on delete restrict,
  primary key (booking_id, task_id)
);
create index on public.booking_tasks (task_id);

create table public.overtime (
  booking_id uuid not null references public.bookings on delete cascade,
  date date not null,
  hours integer not null check (hours between 1 and 2),
  price_fils integer not null check (price_fils >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (booking_id, date)
);

create table public.absences (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings on delete cascade,
  from_date date not null,
  choice text check (choice in ('replacement', 'new-dates', 'cancel')),
  replacement_id text references public.butlers on update cascade on delete restrict,
  chosen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.absences (booking_id);
create index on public.absences (replacement_id);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  butler_id text not null references public.butlers on update cascade on delete cascade,
  -- Empty only for sample reviews. One review per booking.
  booking_id uuid unique references public.bookings on delete cascade,
  author_en text not null,
  author_ar text not null,
  stars integer not null check (stars between 1 and 5),
  comment_en text not null default '' check (char_length(comment_en) <= 500),
  comment_ar text not null default '' check (char_length(comment_ar) <= 500),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.reviews (butler_id);

-- Keep updated_at right -----------------------------------------------------

do $$
declare name text;
begin
  foreach name in array array['butlers', 'tasks', 'cars', 'settings', 'customers', 'id_checks', 'addresses',
    'bookings', 'overtime', 'absences', 'reviews']
  loop
    execute format('create trigger set_updated_at before update on public.%I
      for each row execute function public.set_updated_at()', name);
  end loop;
end;
$$;

-- Access --------------------------------------------------------------------

do $$
declare name text;
begin
  for name in select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant select, insert, update, delete on public.%I to service_role', name);
  end loop;
end;
$$;

-- What the public website shows. Private columns are left out of the grants.
grant select (id, name_en, name_ar, bio_en, bio_ar, gender, languages, years_of_experience, photo_path, active, sort_order)
  on public.butlers to anon, authenticated;
grant select (id, name_en, name_ar, sort_order) on public.tasks to anon, authenticated;
grant select on public.butler_tasks to anon, authenticated;
grant select (butler_id, date) on public.blocked_dates to anon, authenticated;
grant select on public.settings to anon, authenticated;
grant select (id, butler_id, author_en, author_ar, stars, comment_en, comment_ar, hidden, created_at)
  on public.reviews to anon, authenticated;

create policy "Everyone can see active butlers" on public.butlers
  for select to anon, authenticated using (active);
create policy "Everyone can see tasks" on public.tasks
  for select to anon, authenticated using (true);
create policy "Everyone can see what butlers do" on public.butler_tasks
  for select to anon, authenticated using (true);
create policy "Everyone can see days off" on public.blocked_dates
  for select to anon, authenticated using (true);
create policy "Everyone can see prices and rules" on public.settings
  for select to anon, authenticated using (true);
create policy "Everyone can see reviews that are not hidden" on public.reviews
  for select to anon, authenticated using (not hidden);
