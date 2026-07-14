import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureSeedData } from "@/lib/seed-supabase";
import {
  mapAudibleCall,
  mapDocument,
  mapFavorite,
  mapItineraryDay,
  mapItineraryItem,
  mapJournalEntry,
  mapPackingItem,
  mapPackingLibraryItem,
  mapPackingList,
  mapReservation,
  mapTraveler,
  mapTravelerDefaultItem,
  mapTrip,
} from "@/lib/supabase/mappers";
import type { AppData } from "@/lib/types";

// Single seam between the app and its data source. Everything here reads
// through the signed-in user's own Supabase rows (enforced by row-level
// security), so no call site needs to know or care that it used to read
// from lib/data/* directly.
export async function getAppData(): Promise<AppData> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Link any pending trip invites addressed to this account before loading
  // data, so a freshly-accepted collaborator sees the shared trip on their
  // very first load rather than needing a second refresh.
  const { error: claimError } = await supabase.rpc("claim_trip_invites");
  if (claimError) console.error("[waypoint] claim_trip_invites failed:", claimError);

  await ensureSeedData(supabase, user.id);

  const [
    travelersRes,
    travelerItemsRes,
    tripsRes,
    tripTravelersRes,
    daysRes,
    itemsRes,
    reservationsRes,
    listsRes,
    packingItemsRes,
    audibleCallsRes,
    journalRes,
    documentsRes,
    favoritesRes,
    libraryItemsRes,
  ] = await Promise.all([
    supabase.from("travelers").select("*"),
    supabase.from("traveler_default_items").select("*"),
    supabase.from("trips").select("*"),
    supabase.from("trip_travelers").select("*"),
    supabase.from("itinerary_days").select("*"),
    supabase.from("itinerary_items").select("*"),
    supabase.from("reservations").select("*"),
    supabase.from("packing_lists").select("*"),
    supabase.from("packing_items").select("*"),
    supabase.from("audible_calls").select("*"),
    supabase.from("journal_entries").select("*"),
    supabase.from("documents").select("*"),
    supabase.from("favorites").select("*"),
    supabase.from("packing_library_items").select("*"),
  ]);

  const firstError = [
    travelersRes,
    travelerItemsRes,
    tripsRes,
    tripTravelersRes,
    daysRes,
    itemsRes,
    reservationsRes,
    listsRes,
    packingItemsRes,
    audibleCallsRes,
    journalRes,
    documentsRes,
    favoritesRes,
    libraryItemsRes,
  ].find((res) => res.error)?.error;
  if (firstError) throw firstError;

  const defaultItemsByTraveler = new Map<string, ReturnType<typeof mapTravelerDefaultItem>[]>();
  for (const row of travelerItemsRes.data ?? []) {
    const list = defaultItemsByTraveler.get(row.traveler_id) ?? [];
    list.push(mapTravelerDefaultItem(row));
    defaultItemsByTraveler.set(row.traveler_id, list);
  }
  const travelers = (travelersRes.data ?? []).map((row) =>
    mapTraveler(row, defaultItemsByTraveler.get(row.id) ?? [])
  );

  const travelerIdsByTrip = new Map<string, string[]>();
  for (const row of tripTravelersRes.data ?? []) {
    const list = travelerIdsByTrip.get(row.trip_id) ?? [];
    list.push(row.traveler_id);
    travelerIdsByTrip.set(row.trip_id, list);
  }
  const trips = (tripsRes.data ?? []).map((row) =>
    mapTrip(row, travelerIdsByTrip.get(row.id) ?? [])
  );

  return {
    trips,
    travelers,
    itineraryDays: (daysRes.data ?? []).map(mapItineraryDay),
    itineraryItems: (itemsRes.data ?? []).map(mapItineraryItem),
    reservations: (reservationsRes.data ?? []).map(mapReservation),
    packingLists: (listsRes.data ?? []).map(mapPackingList),
    packingItems: (packingItemsRes.data ?? []).map(mapPackingItem),
    audibleCalls: (audibleCallsRes.data ?? []).map(mapAudibleCall),
    journalEntries: (journalRes.data ?? []).map(mapJournalEntry),
    documents: (documentsRes.data ?? []).map(mapDocument),
    favorites: (favoritesRes.data ?? []).map(mapFavorite),
    packingLibraryItems: (libraryItemsRes.data ?? []).map(mapPackingLibraryItem),
  };
}
