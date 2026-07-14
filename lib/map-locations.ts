import type { AudibleCall, ItineraryDay, ItineraryItem, MapLocation, Trip } from "@/lib/types";

// Expects data already scoped to a single trip.
export function deriveMapLocations(
  trip: Trip,
  itineraryDays: ItineraryDay[],
  itineraryItems: ItineraryItem[],
  audibleCalls: AudibleCall[]
): MapLocation[] {
  const locations: MapLocation[] = [];
  const dayById = new Map(itineraryDays.map((d) => [d.id, d]));

  for (const hotel of trip.hotels) {
    if (!hotel.location) continue;
    locations.push({
      id: `map-${hotel.id}`,
      name: hotel.name,
      category: "lodging",
      area: hotel.address,
      location: hotel.location,
    });
  }

  for (const item of itineraryItems) {
    if (!item.location) continue;
    const day = dayById.get(item.dayId);
    locations.push({
      id: `map-${item.id}`,
      name: item.title,
      category: item.category,
      area: day?.location ?? trip.destinations[0] ?? "",
      location: item.location,
    });
  }

  for (const call of audibleCalls) {
    if (!call.location) continue;
    locations.push({
      id: `map-${call.id}`,
      name: call.name,
      category: "audible-call",
      area: call.area,
      location: call.location,
    });
  }

  return locations;
}
