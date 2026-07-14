-- One-time cleanup for the duplicate demo data created by a signup race
-- condition (now fixed in lib/seed-supabase.ts via the profiles table).
-- Safe to run once; keeps the oldest row in each duplicate group and lets
-- cascading deletes clean up everything attached to a removed trip.
-- Run this AFTER re-applying schema.sql (for the new `profiles` table).

delete from trips t
using (
  select id, row_number() over (partition by user_id, title order by created_at asc) as rn
  from trips
) dup
where t.id = dup.id and dup.rn > 1;

delete from travelers t
using (
  select id, row_number() over (partition by user_id, name order by created_at asc) as rn
  from travelers
) dup
where t.id = dup.id and dup.rn > 1;

delete from favorites f
using (
  select id, row_number() over (partition by user_id, name order by created_at asc) as rn
  from favorites
) dup
where f.id = dup.id and dup.rn > 1;

delete from packing_library_items p
using (
  select id, row_number() over (partition by user_id, label order by created_at asc) as rn
  from packing_library_items
) dup
where p.id = dup.id and dup.rn > 1;

-- Mark every existing account as already-seeded so the fixed seed function
-- doesn't try to run again for them.
insert into profiles (id, demo_seeded)
select id, true from auth.users
on conflict (id) do update set demo_seeded = true;
