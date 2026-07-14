import type { SupabaseClient } from "@supabase/supabase-js";
import { travelers as seedTravelers } from "@/lib/data/travelers";
import { trips as seedTrips } from "@/lib/data/trips";
import { itineraryDays as seedDays, itineraryItems as seedItems } from "@/lib/data/itinerary";
import { reservations as seedReservations } from "@/lib/data/reservations";
import { packingLists as seedPackingLists, packingItems as seedPackingItems } from "@/lib/data/packing";
import { audibleCalls as seedAudibleCalls } from "@/lib/data/audible-calls";
import { documents as seedDocuments } from "@/lib/data/documents";
import { favorites as seedFavorites } from "@/lib/data/favorites";
import { packingLibraryItems as seedPackingLibraryItems } from "@/lib/data/packing-library";

function isPresent<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

// Runs once per new account — copies the local demo dataset (the Granite &
// Grapes trip, Kyle & Rachel, etc.) into that user's own Supabase rows so
// sign-up doesn't drop someone into a completely empty app.
//
// Guarded by an atomic claim on `profiles.demo_seeded` rather than a
// "select count, then insert" check: several requests can hit this
// concurrently on first login (route prefetching, StrictMode, etc.), and a
// plain count check has a race window where more than one of them sees
// zero trips and proceeds to seed. `insert ... on conflict do nothing` is
// atomic at the database level, so only the request that actually wins the
// race gets rows back and seeds; every other concurrent caller gets an
// empty result and returns immediately.
export async function ensureSeedData(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data: claimed, error: claimError } = await supabase
    .from("profiles")
    .upsert({ id: userId, demo_seeded: true }, { onConflict: "id", ignoreDuplicates: true })
    .select("id");
  if (claimError) throw claimError;
  if (!claimed || claimed.length === 0) return;

  const travelerIdMap = new Map<string, string>();
  for (const traveler of seedTravelers) {
    const { data, error } = await supabase
      .from("travelers")
      .insert({ user_id: userId, name: traveler.name, color_tag: traveler.colorTag })
      .select("id")
      .single();
    if (error || !data) throw error ?? new Error("Failed to seed traveler");
    travelerIdMap.set(traveler.id, data.id);

    if (traveler.defaultPackingItems.length > 0) {
      await supabase.from("traveler_default_items").insert(
        traveler.defaultPackingItems.map((item) => ({
          user_id: userId,
          traveler_id: data.id,
          label: item.label,
          category: item.category ?? null,
          notes: item.notes ?? null,
        }))
      );
    }
  }

  const tripIdMap = new Map<string, string>();
  for (const trip of seedTrips) {
    const { data, error } = await supabase
      .from("trips")
      .insert({
        user_id: userId,
        title: trip.title,
        destinations: trip.destinations,
        start_date: trip.startDate,
        end_date: trip.endDate,
        trip_type: trip.tripType,
        status: trip.status,
        trip_rules: trip.tripRules,
        hotels: trip.hotels,
        flights: trip.flights,
        is_template: trip.isTemplate ?? false,
      })
      .select("id")
      .single();
    if (error || !data) throw error ?? new Error("Failed to seed trip");
    tripIdMap.set(trip.id, data.id);

    const travelerRows = trip.travelerIds
      .map((oldId) => travelerIdMap.get(oldId))
      .filter(isPresent)
      .map((travelerId) => ({ trip_id: data.id, traveler_id: travelerId }));
    if (travelerRows.length > 0) {
      await supabase.from("trip_travelers").insert(travelerRows);
    }
  }

  const dayIdMap = new Map<string, string>();
  for (const day of seedDays) {
    const newTripId = tripIdMap.get(day.tripId);
    if (!newTripId) continue;
    const { data, error } = await supabase
      .from("itinerary_days")
      .insert({
        user_id: userId,
        trip_id: newTripId,
        date: day.date,
        label: day.label,
        location: day.location,
        summary: day.summary,
      })
      .select("id")
      .single();
    if (error || !data) throw error ?? new Error("Failed to seed itinerary day");
    dayIdMap.set(day.id, data.id);
  }

  const itemRows = seedItems
    .map((item) => {
      const newTripId = tripIdMap.get(item.tripId);
      const newDayId = dayIdMap.get(item.dayId);
      if (!newTripId || !newDayId) return null;
      return {
        user_id: userId,
        trip_id: newTripId,
        day_id: newDayId,
        time: item.time,
        sort_key: item.sortKey,
        title: item.title,
        category: item.category,
        address: item.address ?? null,
        location: item.location ?? null,
        notes: item.notes ?? null,
        booking_status: item.bookingStatus,
        is_optional: item.isOptional,
        completed: item.completed,
        order: item.order,
      };
    })
    .filter(isPresent);
  if (itemRows.length > 0) await supabase.from("itinerary_items").insert(itemRows);

  const reservationRows = seedReservations
    .map((r) => {
      const newTripId = tripIdMap.get(r.tripId);
      if (!newTripId) return null;
      return {
        user_id: userId,
        trip_id: newTripId,
        venue: r.venue,
        date: r.date,
        time: r.time ?? null,
        status: r.status,
        category: r.category,
        confirmation_number: r.confirmationNumber ?? null,
        notes: r.notes ?? null,
        booking_link: r.bookingLink ?? null,
        location: r.location ?? null,
        address: r.address ?? null,
      };
    })
    .filter(isPresent);
  if (reservationRows.length > 0) await supabase.from("reservations").insert(reservationRows);

  const listIdMap = new Map<string, string>();
  for (const list of seedPackingLists) {
    const newTripId = tripIdMap.get(list.tripId);
    if (!newTripId) continue;
    const newTravelerId = list.travelerId ? travelerIdMap.get(list.travelerId) : undefined;
    const { data, error } = await supabase
      .from("packing_lists")
      .insert({
        user_id: userId,
        trip_id: newTripId,
        traveler_id: newTravelerId ?? null,
        label: list.label,
        description: list.description,
      })
      .select("id")
      .single();
    if (error || !data) throw error ?? new Error("Failed to seed packing list");
    listIdMap.set(list.id, data.id);
  }

  const packingItemRows = seedPackingItems
    .map((item) => {
      const newTripId = tripIdMap.get(item.tripId);
      const newListId = listIdMap.get(item.listId);
      if (!newTripId || !newListId) return null;
      return {
        user_id: userId,
        trip_id: newTripId,
        list_id: newListId,
        label: item.label,
        checked: item.checked,
        notes: item.notes ?? null,
      };
    })
    .filter(isPresent);
  if (packingItemRows.length > 0) await supabase.from("packing_items").insert(packingItemRows);

  const audibleCallRows = seedAudibleCalls
    .map((call) => {
      const newTripId = tripIdMap.get(call.tripId);
      if (!newTripId) return null;
      return {
        user_id: userId,
        trip_id: newTripId,
        name: call.name,
        area: call.area,
        category: call.category,
        reason: call.reason,
        address: call.address,
        location: call.location ?? null,
        added_to_itinerary: call.addedToItinerary,
      };
    })
    .filter(isPresent);
  if (audibleCallRows.length > 0) await supabase.from("audible_calls").insert(audibleCallRows);

  const documentRows = seedDocuments
    .map((doc) => {
      const newTripId = tripIdMap.get(doc.tripId);
      if (!newTripId) return null;
      return {
        user_id: userId,
        trip_id: newTripId,
        title: doc.title,
        url: doc.url ?? null,
        category: doc.category,
        notes: doc.notes ?? null,
      };
    })
    .filter(isPresent);
  if (documentRows.length > 0) await supabase.from("documents").insert(documentRows);

  if (seedFavorites.length > 0) {
    const rows = seedFavorites.map((fav) => ({
      user_id: userId,
      name: fav.name,
      category: fav.category,
      address: fav.address ?? null,
      location: fav.location ?? null,
      notes: fav.notes ?? null,
      source_trip_id: fav.sourceTripId ? (tripIdMap.get(fav.sourceTripId) ?? null) : null,
    }));
    await supabase.from("favorites").insert(rows);
  }

  if (seedPackingLibraryItems.length > 0) {
    const rows = seedPackingLibraryItems.map((item) => ({
      user_id: userId,
      label: item.label,
      category: item.category ?? null,
      notes: item.notes ?? null,
    }));
    await supabase.from("packing_library_items").insert(rows);
  }
}
