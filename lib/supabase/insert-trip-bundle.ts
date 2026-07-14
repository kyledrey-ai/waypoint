import type { SupabaseClient } from "@supabase/supabase-js";
import type { TripBundleResult } from "@/lib/trip-instantiate";
import {
  mapItineraryDay,
  mapItineraryItem,
  mapPackingItem,
  mapPackingList,
  mapReservation,
  mapTrip,
} from "@/lib/supabase/mappers";

// Inserts a freshly-built trip bundle (client-generated temp ids from
// generateTripContent / instantiateTripFromSource) into Supabase, and
// returns the same shape with every id swapped for its real database id —
// that's what the reducer should hold, since only DB ids are stable for
// later updates/deletes. Runs client-side against the signed-in user's own
// session, so `user_id` is left off every insert and filled in by each
// column's `default auth.uid()`.
export async function insertTripBundle(
  supabase: SupabaseClient,
  bundle: TripBundleResult
): Promise<TripBundleResult> {
  const { trip, days, items, reservations, packingLists, packingItems } = bundle;

  const { data: tripRow, error: tripError } = await supabase
    .from("trips")
    .insert({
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
    .select("*")
    .single();
  if (tripError || !tripRow) throw tripError ?? new Error("Failed to create trip");

  if (trip.travelerIds.length > 0) {
    const { error } = await supabase
      .from("trip_travelers")
      .insert(trip.travelerIds.map((travelerId) => ({ trip_id: tripRow.id, traveler_id: travelerId })));
    if (error) throw error;
  }

  const dayIdMap = new Map<string, string>();
  const newDays = [];
  for (const day of days) {
    const { data: dayRow, error } = await supabase
      .from("itinerary_days")
      .insert({
        trip_id: tripRow.id,
        date: day.date,
        label: day.label,
        location: day.location,
        summary: day.summary,
      })
      .select("*")
      .single();
    if (error || !dayRow) throw error ?? new Error("Failed to create itinerary day");
    dayIdMap.set(day.id, dayRow.id);
    newDays.push(mapItineraryDay(dayRow));
  }

  let newItems: ReturnType<typeof mapItineraryItem>[] = [];
  if (items.length > 0) {
    const rows = items.map((item) => ({
      trip_id: tripRow.id,
      day_id: dayIdMap.get(item.dayId)!,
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
    }));
    const { data, error } = await supabase.from("itinerary_items").insert(rows).select("*");
    if (error) throw error;
    newItems = (data ?? []).map(mapItineraryItem);
  }

  let newReservations: ReturnType<typeof mapReservation>[] = [];
  if (reservations.length > 0) {
    const rows = reservations.map((r) => ({
      trip_id: tripRow.id,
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
    }));
    const { data, error } = await supabase.from("reservations").insert(rows).select("*");
    if (error) throw error;
    newReservations = (data ?? []).map(mapReservation);
  }

  const listIdMap = new Map<string, string>();
  const newPackingLists = [];
  for (const list of packingLists) {
    const { data: listRow, error } = await supabase
      .from("packing_lists")
      .insert({
        trip_id: tripRow.id,
        traveler_id: list.travelerId ?? null,
        label: list.label,
        description: list.description,
      })
      .select("*")
      .single();
    if (error || !listRow) throw error ?? new Error("Failed to create packing list");
    listIdMap.set(list.id, listRow.id);
    newPackingLists.push(mapPackingList(listRow));
  }

  let newPackingItems: ReturnType<typeof mapPackingItem>[] = [];
  if (packingItems.length > 0) {
    const rows = packingItems.map((item) => ({
      trip_id: tripRow.id,
      list_id: listIdMap.get(item.listId)!,
      label: item.label,
      checked: item.checked,
      notes: item.notes ?? null,
      library_item_id: item.libraryItemId ?? null,
    }));
    const { data, error } = await supabase.from("packing_items").insert(rows).select("*");
    if (error) throw error;
    newPackingItems = (data ?? []).map(mapPackingItem);
  }

  return {
    trip: mapTrip(tripRow, trip.travelerIds),
    days: newDays,
    items: newItems,
    reservations: newReservations,
    packingLists: newPackingLists,
    packingItems: newPackingItems,
  };
}
