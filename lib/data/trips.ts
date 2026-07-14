import { GRANITE_GRAPES_TRIP_ID, KYLE_ID, RACHEL_ID } from "@/lib/data/ids";
import type { Trip } from "@/lib/types";

export const DEFAULT_TRIP_RULES = [
  "One great meal beats two average ones.",
  "No more than two wineries in one day.",
  "If we are having fun, do not leave just because the itinerary says so.",
  "Order the house specialty.",
  "Buy the bottle we would regret not buying.",
  "Leave room for spontaneous stops.",
  "Listen to locals.",
  "No reservations after 3 PM on the last full day.",
  "Experience Napa; do not conquer Napa.",
];

export const trips: Trip[] = [
  {
    id: GRANITE_GRAPES_TRIP_ID,
    title: "Granite & Grapes",
    destinations: ["Fresno", "Yosemite", "Napa Valley", "San Francisco"],
    startDate: "2026-09-19",
    endDate: "2026-09-27",
    travelerIds: [KYLE_ID, RACHEL_ID],
    tripType: "food-wine",
    status: "planned",
    tripRules: DEFAULT_TRIP_RULES,
    hotels: [
      {
        id: "hotel-oakhurst",
        name: "Holiday Inn Express Oakhurst",
        checkIn: "2026-09-19",
        checkOut: "2026-09-20",
        address: "40120 CA-41, Oakhurst, CA 93644",
        location: { lat: 37.3216, lng: -119.6524 },
        confirmationNumber: "HIE-2296014",
      },
      {
        id: "hotel-autocamp",
        name: "AutoCamp Yosemite",
        checkIn: "2026-09-20",
        checkOut: "2026-09-23",
        address: "6191 CA-140, Midpines, CA 95345",
        location: { lat: 37.5372, lng: -119.9018 },
        confirmationNumber: "AC-YOS-88214",
      },
      {
        id: "hotel-carneros",
        name: "Carneros Resort and Spa",
        checkIn: "2026-09-23",
        checkOut: "2026-09-27",
        address: "4048 Sonoma Hwy, Napa, CA 94559",
        location: { lat: 38.2854, lng: -122.3425 },
        confirmationNumber: "CRS-501739",
      },
    ],
    flights: [
      {
        id: "flight-out",
        label: "Outbound",
        status: "confirmed",
        airport: "Fresno Yosemite International (FAT)",
        date: "2026-09-19",
        approxTime: "Morning arrival",
        notes: "Rental car pickup at FAT, then straight to an early dinner at Saizon.",
      },
      {
        id: "flight-home",
        label: "Return",
        status: "planned",
        airport: "San Francisco International (SFO)",
        date: "2026-09-27",
        approxTime: "~11:55 PM",
        notes: "Redeye out of SFO — flight not yet booked. Keep the last day loose in the city.",
      },
    ],
  },
];
