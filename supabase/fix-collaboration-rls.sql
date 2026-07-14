-- Standalone fix for the trips <-> trip_collaborators RLS recursion.
-- Run this by itself in the Supabase SQL editor so any error is easy to spot.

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

drop policy if exists "owner_manages_collaborators" on trip_collaborators;
create policy "owner_manages_collaborators" on trip_collaborators for all
  using (is_trip_owner(trip_id))
  with check (is_trip_owner(trip_id));

drop policy if exists "collaborator_sees_own_invite" on trip_collaborators;
create policy "collaborator_sees_own_invite" on trip_collaborators for select
  using (user_id = auth.uid());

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

drop policy if exists "collaborator_reads_trip_travelers" on travelers;
create policy "collaborator_reads_trip_travelers" on travelers for select
  using (exists (
    select 1 from trip_travelers tt
    where tt.traveler_id = travelers.id and is_trip_collaborator(tt.trip_id)
  ));

-- Verify: this should show qual referencing is_trip_owner(...)/is_trip_collaborator(...),
-- not raw "EXISTS (SELECT 1 FROM trips/trip_collaborators ...)".
select policyname, tablename, qual, with_check
from pg_policies
where tablename in ('trips','trip_collaborators')
order by tablename, policyname;
