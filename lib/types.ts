// Domain types for the multi-trip platform. Every entity that belongs to a
// trip carries a `tripId` (and, where relevant, a parent id like `dayId` /
// `listId`) so this shape maps 1:1 onto normalized Supabase tables later —
// see lib/repository.ts for the single seam where the swap happens.

export interface GeoPoint {
  lat: number;
  lng: number;
}

// ---------- Travelers ----------

export interface PackingLibraryItem {
  id: string;
  label: string;
  category?: string;
  notes?: string;
}

export type TravelerColor = "wine" | "moss" | "sky-slate" | "gold" | "clay";

export interface Traveler {
  id: string;
  name: string;
  colorTag: TravelerColor;
  defaultPackingItems: PackingLibraryItem[];
}

// ---------- Trips ----------

export type TripType =
  | "road-trip"
  | "national-parks"
  | "food-wine"
  | "international"
  | "weekend-getaway"
  | "blank";

export type TripStatus = "draft" | "planned" | "archived";

export interface Hotel {
  id: string;
  name: string;
  checkIn: string; // ISO date
  checkOut: string; // ISO date
  address: string;
  location?: GeoPoint;
  confirmationNumber?: string;
}

export type FlightStatus = "confirmed" | "planned";

export interface FlightLeg {
  id: string;
  label: string; // "Outbound" | "Return"
  status: FlightStatus;
  airport: string;
  date: string; // ISO date
  approxTime?: string;
  notes?: string;
}

export interface Trip {
  id: string;
  title: string;
  destinations: string[];
  startDate: string; // ISO date
  endDate: string; // ISO date
  travelerIds: string[];
  tripType: TripType;
  status: TripStatus;
  tripRules: string[];
  hotels: Hotel[];
  flights: FlightLeg[];
  isTemplate?: boolean;
  createdFromTemplateId?: string;
}

// ---------- Itinerary ----------

export type ItineraryCategory =
  | "lodging"
  | "food"
  | "wine"
  | "hike"
  | "travel"
  | "optional"
  | "sight";

export type BookingStatus = "confirmed" | "pending" | "unbooked";

export interface ItineraryDay {
  id: string;
  tripId: string;
  date: string; // ISO date
  label: string; // "Day 1"
  location: string;
  summary: string;
}

export interface ItineraryItem {
  id: string;
  tripId: string;
  dayId: string;
  time: string; // display string, e.g. "11:30 AM"
  sortKey: number; // 24h minutes-since-midnight, used for default ordering
  title: string;
  category: ItineraryCategory;
  address?: string;
  location?: GeoPoint;
  notes?: string;
  bookingStatus: BookingStatus;
  isOptional: boolean;
  completed: boolean;
  order: number; // user-controlled manual order within the day
}

// ---------- Reservations ----------

export type ReservationStatus =
  | "booked"
  | "needs-booking"
  | "waiting-for-window"
  | "optional";

export type ReservationCategory = "food" | "wine" | "lodging" | "activity";

export interface Reservation {
  id: string;
  tripId: string;
  venue: string;
  date: string; // ISO date
  time?: string;
  status: ReservationStatus;
  category: ReservationCategory;
  confirmationNumber?: string;
  notes?: string;
  bookingLink?: string;
  location?: GeoPoint;
  address?: string;
}

// ---------- Packing ----------

export interface PackingList {
  id: string;
  tripId: string;
  travelerId?: string; // absent = a shared / occasion-based list, not tied to one traveler
  label: string;
  description: string;
}

export interface PackingItem {
  id: string;
  tripId: string;
  listId: string;
  label: string;
  checked: boolean;
  notes?: string;
  libraryItemId?: string; // traces back to a PackingLibraryItem, if copied from one
}

// ---------- Audible calls ----------

export interface AudibleCall {
  id: string;
  tripId: string;
  name: string;
  area: string;
  category: string;
  reason: string;
  address: string;
  location?: GeoPoint;
  addedToItinerary: boolean;
}

// ---------- Journal ----------

export interface JournalEntry {
  id: string;
  tripId: string;
  title: string; // what happened, or where — a meal, a hike, a drive, a view
  category?: ItineraryCategory; // optional tag so entries can carry a category icon
  date: string; // ISO date
  rating: number; // 1-5
  highlight: string; // whatever stood out — a dish, a wine, a view, a moment
  notes: string;
  purchased: boolean; // bought something to remember it by
  price?: number;
  wouldRepeat: boolean; // would do this again
}

// ---------- Documents ----------

export type DocumentCategory = "confirmation" | "reference" | "other";

export interface TripDocument {
  id: string;
  tripId: string;
  title: string;
  url?: string;
  category: DocumentCategory;
  notes?: string;
}

// ---------- Favorites (global, not trip-scoped) ----------

export type FavoriteCategory = "food" | "lodging" | "wine" | "hike" | "activity" | "optional";

export interface Favorite {
  id: string;
  name: string;
  category: FavoriteCategory;
  address?: string;
  location?: GeoPoint;
  notes?: string;
  sourceTripId?: string; // which trip it was originally saved from, if any
}

// ---------- Map ----------

export type MapPinCategory = ItineraryCategory | "audible-call" | "journal" | "favorite";

export interface MapLocation {
  id: string;
  name: string;
  category: MapPinCategory;
  area: string;
  location: GeoPoint;
}

// ---------- Global app data ----------

export interface AppData {
  trips: Trip[];
  travelers: Traveler[];
  itineraryDays: ItineraryDay[];
  itineraryItems: ItineraryItem[];
  reservations: Reservation[];
  packingLists: PackingList[];
  packingItems: PackingItem[];
  audibleCalls: AudibleCall[];
  journalEntries: JournalEntry[];
  documents: TripDocument[];
  favorites: Favorite[];
  packingLibraryItems: PackingLibraryItem[];
}
