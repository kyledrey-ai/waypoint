// Converts Postgres rows (snake_case) into the app's camelCase domain types.
// Every `??` -> undefined turns a SQL null back into an absent optional field.
import type {
  AudibleCall,
  Favorite,
  GeoPoint,
  ItineraryDay,
  ItineraryItem,
  JournalEntry,
  PackingItem,
  PackingLibraryItem,
  PackingList,
  Reservation,
  Traveler,
  Trip,
  TripDocument,
} from "@/lib/types";

// ---- Reverse direction: app-shaped patches -> Postgres update payloads ----
// Only include a key if the patch explicitly set it, so a partial update
// doesn't accidentally null out columns the caller didn't touch.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

export function mapTraveler(row: Row, defaultPackingItems: PackingLibraryItem[]): Traveler {
  return {
    id: row.id,
    name: row.name,
    colorTag: row.color_tag,
    defaultPackingItems,
  };
}

export function mapTravelerDefaultItem(row: Row): PackingLibraryItem {
  return {
    id: row.id,
    label: row.label,
    category: row.category ?? undefined,
    notes: row.notes ?? undefined,
  };
}

export function mapTrip(row: Row, travelerIds: string[]): Trip {
  return {
    id: row.id,
    title: row.title,
    destinations: row.destinations ?? [],
    startDate: row.start_date,
    endDate: row.end_date,
    travelerIds,
    tripType: row.trip_type,
    status: row.status,
    tripRules: row.trip_rules ?? [],
    hotels: row.hotels ?? [],
    flights: row.flights ?? [],
    isTemplate: row.is_template ?? false,
    createdFromTemplateId: row.created_from_template_id ?? undefined,
  };
}

export function mapItineraryDay(row: Row): ItineraryDay {
  return {
    id: row.id,
    tripId: row.trip_id,
    date: row.date,
    label: row.label,
    location: row.location,
    summary: row.summary,
  };
}

export function mapItineraryItem(row: Row): ItineraryItem {
  return {
    id: row.id,
    tripId: row.trip_id,
    dayId: row.day_id,
    time: row.time,
    sortKey: row.sort_key,
    title: row.title,
    category: row.category,
    address: row.address ?? undefined,
    location: (row.location as GeoPoint | null) ?? undefined,
    notes: row.notes ?? undefined,
    bookingStatus: row.booking_status,
    isOptional: row.is_optional,
    completed: row.completed,
    order: row.order,
  };
}

export function mapReservation(row: Row): Reservation {
  return {
    id: row.id,
    tripId: row.trip_id,
    venue: row.venue,
    date: row.date,
    time: row.time ?? undefined,
    status: row.status,
    category: row.category,
    confirmationNumber: row.confirmation_number ?? undefined,
    notes: row.notes ?? undefined,
    bookingLink: row.booking_link ?? undefined,
    location: (row.location as GeoPoint | null) ?? undefined,
    address: row.address ?? undefined,
  };
}

export function mapPackingList(row: Row): PackingList {
  return {
    id: row.id,
    tripId: row.trip_id,
    travelerId: row.traveler_id ?? undefined,
    label: row.label,
    description: row.description,
  };
}

export function mapPackingItem(row: Row): PackingItem {
  return {
    id: row.id,
    tripId: row.trip_id,
    listId: row.list_id,
    label: row.label,
    checked: row.checked,
    notes: row.notes ?? undefined,
    libraryItemId: row.library_item_id ?? undefined,
  };
}

export function mapAudibleCall(row: Row): AudibleCall {
  return {
    id: row.id,
    tripId: row.trip_id,
    name: row.name,
    area: row.area,
    category: row.category,
    reason: row.reason,
    address: row.address,
    location: (row.location as GeoPoint | null) ?? undefined,
    addedToItinerary: row.added_to_itinerary,
  };
}

export function mapJournalEntry(row: Row): JournalEntry {
  return {
    id: row.id,
    tripId: row.trip_id,
    title: row.title,
    category: row.category ?? undefined,
    date: row.date,
    rating: row.rating,
    highlight: row.highlight,
    notes: row.notes,
    purchased: row.purchased,
    price: row.price ?? undefined,
    wouldRepeat: row.would_repeat,
  };
}

export function mapDocument(row: Row): TripDocument {
  return {
    id: row.id,
    tripId: row.trip_id,
    title: row.title,
    url: row.url ?? undefined,
    category: row.category,
    notes: row.notes ?? undefined,
  };
}

export function mapFavorite(row: Row): Favorite {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    address: row.address ?? undefined,
    location: (row.location as GeoPoint | null) ?? undefined,
    notes: row.notes ?? undefined,
    sourceTripId: row.source_trip_id ?? undefined,
  };
}

export function mapPackingLibraryItem(row: Row): PackingLibraryItem {
  return {
    id: row.id,
    label: row.label,
    category: row.category ?? undefined,
    notes: row.notes ?? undefined,
  };
}

export function toItineraryItemRow(patch: Partial<ItineraryItem>): Row {
  const row: Row = {};
  if ("time" in patch) row.time = patch.time;
  if ("sortKey" in patch) row.sort_key = patch.sortKey;
  if ("title" in patch) row.title = patch.title;
  if ("category" in patch) row.category = patch.category;
  if ("address" in patch) row.address = patch.address ?? null;
  if ("location" in patch) row.location = patch.location ?? null;
  if ("notes" in patch) row.notes = patch.notes ?? null;
  if ("bookingStatus" in patch) row.booking_status = patch.bookingStatus;
  if ("isOptional" in patch) row.is_optional = patch.isOptional;
  if ("completed" in patch) row.completed = patch.completed;
  if ("order" in patch) row.order = patch.order;
  return row;
}

export function toReservationRow(patch: Partial<Reservation>): Row {
  const row: Row = {};
  if ("venue" in patch) row.venue = patch.venue;
  if ("date" in patch) row.date = patch.date;
  if ("time" in patch) row.time = patch.time ?? null;
  if ("status" in patch) row.status = patch.status;
  if ("category" in patch) row.category = patch.category;
  if ("confirmationNumber" in patch) row.confirmation_number = patch.confirmationNumber ?? null;
  if ("notes" in patch) row.notes = patch.notes ?? null;
  if ("bookingLink" in patch) row.booking_link = patch.bookingLink ?? null;
  if ("location" in patch) row.location = patch.location ?? null;
  if ("address" in patch) row.address = patch.address ?? null;
  return row;
}

export function toTripRow(patch: Partial<Trip>): Row {
  const row: Row = {};
  if ("title" in patch) row.title = patch.title;
  if ("destinations" in patch) row.destinations = patch.destinations;
  if ("startDate" in patch) row.start_date = patch.startDate;
  if ("endDate" in patch) row.end_date = patch.endDate;
  if ("travelerIds" in patch) delete row.travelerIds; // handled separately via trip_travelers
  if ("tripType" in patch) row.trip_type = patch.tripType;
  if ("status" in patch) row.status = patch.status;
  if ("tripRules" in patch) row.trip_rules = patch.tripRules;
  if ("hotels" in patch) row.hotels = patch.hotels;
  if ("flights" in patch) row.flights = patch.flights;
  if ("isTemplate" in patch) row.is_template = patch.isTemplate;
  return row;
}
