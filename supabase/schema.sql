-- Waypoint database schema.
-- Run this once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to re-run: every statement is guarded (extension/table/policy "if not exists").

create extension if not exists pgcrypto;

-- ---------- Profiles ----------
-- One row per account. Its sole job right now is giving the demo-data seed
-- an atomic "claim" to race against — see lib/seed-supabase.ts. Without this,
-- two concurrent requests on first login can both see "0 trips" and both
-- insert the whole demo dataset.

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  demo_seeded boolean not null default false,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

drop policy if exists "owner_access" on profiles;
create policy "owner_access" on profiles for all using (auth.uid() = id) with check (auth.uid() = id);

-- ---------- Travelers ----------

create table if not exists travelers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name text not null,
  color_tag text not null check (color_tag in ('wine', 'moss', 'sky-slate', 'gold', 'clay')),
  created_at timestamptz not null default now()
);

create table if not exists traveler_default_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  traveler_id uuid not null references travelers (id) on delete cascade,
  label text not null,
  category text,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- Packing library (global, reusable items) ----------

create table if not exists packing_library_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  label text not null,
  category text,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- Trips ----------

create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title text not null,
  destinations text[] not null default '{}',
  start_date date not null,
  end_date date not null,
  trip_type text not null check (
    trip_type in ('road-trip', 'national-parks', 'food-wine', 'international', 'weekend-getaway', 'blank')
  ),
  status text not null check (status in ('draft', 'planned', 'archived')),
  trip_rules text[] not null default '{}',
  hotels jsonb not null default '[]',
  flights jsonb not null default '[]',
  is_template boolean not null default false,
  created_from_template_id uuid references trips (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists trip_travelers (
  trip_id uuid not null references trips (id) on delete cascade,
  traveler_id uuid not null references travelers (id) on delete cascade,
  primary key (trip_id, traveler_id)
);

-- ---------- Itinerary ----------

create table if not exists itinerary_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  trip_id uuid not null references trips (id) on delete cascade,
  date date not null,
  label text not null,
  location text not null default '',
  summary text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists itinerary_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  trip_id uuid not null references trips (id) on delete cascade,
  day_id uuid not null references itinerary_days (id) on delete cascade,
  time text not null,
  sort_key integer not null default 0,
  title text not null,
  category text not null check (
    category in ('lodging', 'food', 'wine', 'hike', 'travel', 'optional', 'sight')
  ),
  address text,
  location jsonb,
  notes text,
  booking_status text not null check (booking_status in ('confirmed', 'pending', 'unbooked')),
  is_optional boolean not null default false,
  completed boolean not null default false,
  "order" integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Reservations ----------

create table if not exists reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  trip_id uuid not null references trips (id) on delete cascade,
  venue text not null,
  date date not null,
  time text,
  status text not null check (
    status in ('booked', 'needs-booking', 'waiting-for-window', 'optional')
  ),
  category text not null check (category in ('food', 'wine', 'lodging', 'activity')),
  confirmation_number text,
  notes text,
  booking_link text,
  location jsonb,
  address text,
  created_at timestamptz not null default now()
);

-- ---------- Packing ----------

create table if not exists packing_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  trip_id uuid not null references trips (id) on delete cascade,
  traveler_id uuid references travelers (id) on delete set null,
  label text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists packing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  trip_id uuid not null references trips (id) on delete cascade,
  list_id uuid not null references packing_lists (id) on delete cascade,
  label text not null,
  checked boolean not null default false,
  notes text,
  library_item_id uuid references packing_library_items (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------- Audible calls ----------

create table if not exists audible_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  trip_id uuid not null references trips (id) on delete cascade,
  name text not null,
  area text not null,
  category text not null,
  reason text not null,
  address text not null,
  location jsonb,
  added_to_itinerary boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Journal ----------

create table if not exists journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  trip_id uuid not null references trips (id) on delete cascade,
  title text not null,
  category text check (
    category in ('lodging', 'food', 'wine', 'hike', 'travel', 'optional', 'sight')
  ),
  date date not null,
  rating integer not null check (rating between 1 and 5),
  highlight text not null default '',
  notes text not null default '',
  purchased boolean not null default false,
  price numeric,
  would_repeat boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Documents ----------

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  trip_id uuid not null references trips (id) on delete cascade,
  title text not null,
  url text,
  category text not null check (category in ('confirmation', 'reference', 'other')),
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- Favorites (global, not trip-scoped) ----------

create table if not exists favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name text not null,
  category text not null check (
    category in ('food', 'lodging', 'wine', 'hike', 'activity', 'optional')
  ),
  address text,
  location jsonb,
  notes text,
  source_trip_id uuid references trips (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------- Row-level security ----------
-- Every row is owned by exactly one auth.users row and is only ever
-- visible to / writable by that user.

alter table travelers enable row level security;
alter table traveler_default_items enable row level security;
alter table packing_library_items enable row level security;
alter table trips enable row level security;
alter table trip_travelers enable row level security;
alter table itinerary_days enable row level security;
alter table itinerary_items enable row level security;
alter table reservations enable row level security;
alter table packing_lists enable row level security;
alter table packing_items enable row level security;
alter table audible_calls enable row level security;
alter table journal_entries enable row level security;
alter table documents enable row level security;
alter table favorites enable row level security;

do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'travelers', 'traveler_default_items', 'packing_library_items', 'trips',
      'itinerary_days', 'itinerary_items', 'reservations', 'packing_lists',
      'packing_items', 'audible_calls', 'journal_entries', 'documents', 'favorites'
    ])
  loop
    execute format(
      'drop policy if exists "owner_access" on %I; create policy "owner_access" on %I for all using (auth.uid() = user_id) with check (auth.uid() = user_id);',
      t, t
    );
  end loop;
end $$;

drop policy if exists "owner_access" on trip_travelers;
create policy "owner_access" on trip_travelers for all
  using (exists (select 1 from trips where trips.id = trip_travelers.trip_id and trips.user_id = auth.uid()))
  with check (exists (select 1 from trips where trips.id = trip_travelers.trip_id and trips.user_id = auth.uid()));

-- ---------- Indexes for the common "everything for this trip" queries ----------

create index if not exists idx_itinerary_days_trip on itinerary_days (trip_id);
create index if not exists idx_itinerary_items_trip on itinerary_items (trip_id);
create index if not exists idx_itinerary_items_day on itinerary_items (day_id);
create index if not exists idx_reservations_trip on reservations (trip_id);
create index if not exists idx_packing_lists_trip on packing_lists (trip_id);
create index if not exists idx_packing_items_trip on packing_items (trip_id);
create index if not exists idx_packing_items_list on packing_items (list_id);
create index if not exists idx_audible_calls_trip on audible_calls (trip_id);
create index if not exists idx_journal_entries_trip on journal_entries (trip_id);
create index if not exists idx_documents_trip on documents (trip_id);
create index if not exists idx_traveler_default_items_traveler on traveler_default_items (traveler_id);

-- ---------- Collaboration ----------
-- A trip owner invites someone by email. The invite sits with user_id = null
-- until that email signs up or signs in, at which point claim_trip_invites()
-- (called on every login — see lib/repository.ts) links it to their account.
-- Collaborators get full add/edit rights, same as the owner — no separate
-- view-only role for now.

create table if not exists trip_collaborators (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips (id) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  invited_email text not null,
  invited_by uuid not null references auth.users (id) on delete cascade,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  unique (trip_id, invited_email)
);

alter table trip_collaborators enable row level security;

-- `trips` policies need to check trip_collaborators, and trip_collaborators
-- policies need to check trips — a direct cross-reference between the two
-- is circular and Postgres will error with "infinite recursion detected in
-- policy". These two helper functions break the cycle: security definer
-- means they run as the function owner (which bypasses RLS entirely on a
-- Supabase project's default roles), so a policy calling one of them does a
-- plain, non-RLS-checked lookup instead of re-entering the other table's
-- policies.
create or replace function is_trip_owner(check_trip_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from trips t where t.id = check_trip_id and t.user_id = auth.uid()
  );
$$;

create or replace function is_trip_collaborator(check_trip_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from trip_collaborators tc
    where tc.trip_id = check_trip_id and tc.user_id = auth.uid() and tc.accepted
  );
$$;

grant execute on function is_trip_owner(uuid) to authenticated;
grant execute on function is_trip_collaborator(uuid) to authenticated;

-- Only the trip owner can invite or revoke access.
drop policy if exists "owner_manages_collaborators" on trip_collaborators;
create policy "owner_manages_collaborators" on trip_collaborators for all
  using (is_trip_owner(trip_id))
  with check (is_trip_owner(trip_id));

-- A collaborator can see their own invite row (so they know what they have
-- access to), even though they can't manage the invite list.
drop policy if exists "collaborator_sees_own_invite" on trip_collaborators;
create policy "collaborator_sees_own_invite" on trip_collaborators for select
  using (user_id = auth.uid());

-- Links any pending invites whose email matches the signed-in account.
-- security definer + the auth.uid() scoping means a user can only ever
-- claim invites addressed to their own verified email — never anyone else's.
create or replace function claim_trip_invites()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update trip_collaborators
  set user_id = auth.uid(), accepted = true
  where user_id is null
    and lower(invited_email) = lower((select email from auth.users where id = auth.uid()));
end;
$$;

grant execute on function claim_trip_invites() to authenticated;

-- Additive policies: everything below grants collaborators the same access
-- an owner has, without touching the existing "owner_access" policies.
-- Multiple permissive policies for the same command are OR'd together in
-- Postgres, so this can only expand access, never narrow it.

drop policy if exists "collaborator_access" on trips;
create policy "collaborator_access" on trips for all
  using (is_trip_collaborator(id))
  with check (is_trip_collaborator(id));

do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'itinerary_days', 'itinerary_items', 'reservations', 'packing_lists',
      'packing_items', 'audible_calls', 'journal_entries', 'documents'
    ])
  loop
    execute format(
      'drop policy if exists "collaborator_access" on %I; ' ||
      'create policy "collaborator_access" on %I for all ' ||
      'using (is_trip_collaborator(trip_id)) with check (is_trip_collaborator(trip_id));',
      t, t
    );
  end loop;
end $$;

drop policy if exists "collaborator_access" on trip_travelers;
create policy "collaborator_access" on trip_travelers for all
  using (is_trip_collaborator(trip_id))
  with check (is_trip_collaborator(trip_id));

-- Travelers themselves stay owned by whoever created them, but a
-- collaborator needs to be able to read the traveler names/colors attached
-- to a trip they were invited to (read-only — they can't edit someone
-- else's personal traveler profile).
drop policy if exists "collaborator_reads_trip_travelers" on travelers;
create policy "collaborator_reads_trip_travelers" on travelers for select
  using (exists (
    select 1 from trip_travelers tt
    where tt.traveler_id = travelers.id and is_trip_collaborator(tt.trip_id)
  ));

create index if not exists idx_trip_collaborators_trip on trip_collaborators (trip_id);
create index if not exists idx_trip_collaborators_user on trip_collaborators (user_id);
create index if not exists idx_trip_collaborators_email on trip_collaborators (lower(invited_email));
