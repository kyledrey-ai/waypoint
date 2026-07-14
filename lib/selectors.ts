import type { AppData } from "@/lib/types";

export function getTripBundle(data: AppData, tripId: string) {
  return {
    trip: data.trips.find((t) => t.id === tripId),
    days: data.itineraryDays
      .filter((d) => d.tripId === tripId)
      .sort((a, b) => a.date.localeCompare(b.date)),
    items: data.itineraryItems.filter((i) => i.tripId === tripId),
    reservations: data.reservations.filter((r) => r.tripId === tripId),
    packingLists: data.packingLists.filter((l) => l.tripId === tripId),
    packingItems: data.packingItems.filter((i) => i.tripId === tripId),
    audibleCalls: data.audibleCalls.filter((c) => c.tripId === tripId),
    journalEntries: data.journalEntries.filter((j) => j.tripId === tripId),
    documents: data.documents.filter((doc) => doc.tripId === tripId),
  };
}

export type TripBundle = ReturnType<typeof getTripBundle>;
