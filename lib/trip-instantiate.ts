import { newId } from "@/lib/id";
import { isoDatesInRange } from "@/lib/date-range";
import type {
  AppData,
  ItineraryDay,
  ItineraryItem,
  PackingItem,
  PackingList,
  Reservation,
  Trip,
  TripStatus,
} from "@/lib/types";

export interface TripBundleResult {
  trip: Trip;
  days: ItineraryDay[];
  items: ItineraryItem[];
  reservations: Reservation[];
  packingLists: PackingList[];
  packingItems: PackingItem[];
}

interface InstantiateOverrides {
  title: string;
  startDate: string;
  endDate: string;
  travelerIds: string[];
  destinations: string[];
  status: TripStatus;
  isTemplate?: boolean;
}

// Clones a trip's structure (itinerary shape, reservation checklist, packing
// lists) onto a new set of dates/travelers. Used by Duplicate Trip, Save as
// Template, and "start a new trip from a saved template."
export function instantiateTripFromSource(
  data: AppData,
  sourceTripId: string,
  overrides: InstantiateOverrides
): TripBundleResult | undefined {
  const source = data.trips.find((t) => t.id === sourceTripId);
  if (!source) return undefined;

  const newTripId = newId("trip");
  const targetDates = isoDatesInRange(overrides.startDate, overrides.endDate);
  const sourceDays = data.itineraryDays
    .filter((d) => d.tripId === sourceTripId)
    .sort((a, b) => a.date.localeCompare(b.date));

  const dayIdMap = new Map<string, string>();
  const days: ItineraryDay[] = targetDates.map((date, index) => {
    const newDayId = newId("day");
    const sourceDay = sourceDays[index];
    if (sourceDay) dayIdMap.set(sourceDay.id, newDayId);
    return {
      id: newDayId,
      tripId: newTripId,
      date,
      label: `Day ${index + 1}`,
      location: sourceDay?.location ?? overrides.destinations.join(" · "),
      summary: sourceDay?.summary ?? "",
    };
  });

  const items: ItineraryItem[] = data.itineraryItems
    .filter((item) => dayIdMap.has(item.dayId))
    .map((item) => ({
      ...item,
      id: newId("item"),
      tripId: newTripId,
      dayId: dayIdMap.get(item.dayId)!,
      completed: false,
      bookingStatus: "unbooked",
    }));

  const reservations: Reservation[] = data.reservations
    .filter((r) => r.tripId === sourceTripId)
    .map((r) => ({
      ...r,
      id: newId("res"),
      tripId: newTripId,
      status: r.status === "booked" ? "needs-booking" : r.status,
      confirmationNumber: undefined,
    }));

  const listIdMap = new Map<string, string>();
  const packingLists: PackingList[] = data.packingLists
    .filter((l) => l.tripId === sourceTripId)
    .map((l) => {
      const newListId = newId("list");
      listIdMap.set(l.id, newListId);
      return { ...l, id: newListId, tripId: newTripId };
    });

  const packingItems: PackingItem[] = data.packingItems
    .filter((i) => listIdMap.has(i.listId))
    .map((i) => ({
      ...i,
      id: newId("pack"),
      tripId: newTripId,
      listId: listIdMap.get(i.listId)!,
      checked: false,
    }));

  const trip: Trip = {
    id: newTripId,
    title: overrides.title,
    destinations: overrides.destinations,
    startDate: overrides.startDate,
    endDate: overrides.endDate,
    travelerIds: overrides.travelerIds,
    tripType: source.tripType,
    status: overrides.status,
    tripRules: source.tripRules,
    hotels: [],
    flights: [],
    isTemplate: overrides.isTemplate ?? false,
  };

  return { trip, days, items, reservations, packingLists, packingItems };
}
