import { GRANITE_GRAPES_TRIP_ID } from "@/lib/data/ids";
import type { AudibleCall } from "@/lib/types";

const raw: Omit<AudibleCall, "tripId">[] = [
  // St. Helena
  {
    id: "call-model-bakery",
    name: "Model Bakery",
    area: "St. Helena",
    category: "Bakery",
    reason: "Famous English muffins and a strong coffee before a tasting day.",
    address: "1357 Main St, St Helena, CA 94574",
    location: { lat: 38.5052, lng: -122.4703 },
    addedToItinerary: false,
  },
  {
    id: "call-woodhouse-chocolate",
    name: "Woodhouse Chocolate",
    area: "St. Helena",
    category: "Chocolatier",
    reason: "Old-world confectionery counter — good for a between-tastings palate reset.",
    address: "1367 Main St, St Helena, CA 94574",
    location: { lat: 38.5054, lng: -122.4705 },
    addedToItinerary: false,
  },
  {
    id: "call-napa-valley-olive-oil",
    name: "Napa Valley Olive Oil Manufacturing Co.",
    area: "St. Helena",
    category: "Specialty Food",
    reason: "Family-run since 1930 — tastes and pours olive oil right off the press line.",
    address: "835 Charter Oak Ave, St Helena, CA 94574",
    location: { lat: 38.5079, lng: -122.4661 },
    addedToItinerary: false,
  },

  // Yountville
  {
    id: "call-drop-in-tasting-rooms",
    name: "Drop-in tasting rooms",
    area: "Yountville",
    category: "Wine",
    reason: "No plan on purpose — walk until something looks right and pull up a stool.",
    address: "Washington St, Yountville, CA 94599",
    addedToItinerary: false,
  },

  // Downtown Napa
  {
    id: "call-acme-fine-wines",
    name: "ACME Fine Wines",
    area: "Downtown Napa",
    category: "Wine Shop",
    reason: "Small-production bottles you won't find at the big tasting rooms.",
    address: "1440 1st St, Napa, CA 94559",
    location: { lat: 38.2977, lng: -122.2869 },
    addedToItinerary: false,
  },
  {
    id: "call-cadet-wine-beer-bar",
    name: "Cadet Wine & Beer Bar",
    area: "Downtown Napa",
    category: "Wine Bar",
    reason: "By-the-glass flights of things the wineries don't pour — good late-evening stop.",
    address: "930 Franklin St, Napa, CA 94559",
    location: { lat: 38.2988, lng: -122.2858 },
    addedToItinerary: false,
  },
  {
    id: "call-oxbow-public-market",
    name: "Oxbow Public Market",
    area: "Downtown Napa",
    category: "Market",
    reason: "A dozen small vendors under one roof — good for an easy, no-reservation lunch.",
    address: "610 & 644 1st St, Napa, CA 94559",
    location: { lat: 38.2998, lng: -122.2839 },
    addedToItinerary: false,
  },

  // Yosemite
  {
    id: "call-degnans-kitchen",
    name: "Degnan's Kitchen",
    area: "Yosemite",
    category: "Grab & Go",
    reason: "Fast sandwiches and trail snacks in Yosemite Village — good pre-hike fuel stop.",
    address: "Yosemite Village, Yosemite National Park, CA 95389",
    location: { lat: 37.7461, lng: -119.5876 },
    addedToItinerary: false,
  },
  {
    id: "call-yosemite-mountaineering-school",
    name: "Yosemite Mountaineering School Shop",
    area: "Yosemite",
    category: "Outdoor Gear",
    reason: "Last-minute cables gloves, trekking poles, or trail advice from people who hike it weekly.",
    address: "Curry Village, Yosemite National Park, CA 95389",
    location: { lat: 37.7376, lng: -119.5573 },
    addedToItinerary: false,
  },

  // San Francisco
  {
    id: "call-tartine-bakery",
    name: "Tartine Bakery",
    area: "San Francisco",
    category: "Bakery",
    reason: "Worth the line for a morning bun on the way through the Mission.",
    address: "600 Guerrero St, San Francisco, CA 94110",
    location: { lat: 37.7614, lng: -122.4241 },
    addedToItinerary: false,
  },
  {
    id: "call-cable-car-turnaround",
    name: "Powell St. Cable Car Turnaround",
    area: "San Francisco",
    category: "Sight",
    reason: "Quick, classic photo op if there's a gap before heading to the airport.",
    address: "Powell & Market St, San Francisco, CA 94102",
    location: { lat: 37.7845, lng: -122.4079 },
    addedToItinerary: false,
  },
];

export const audibleCalls: AudibleCall[] = raw.map((c) => ({
  ...c,
  tripId: GRANITE_GRAPES_TRIP_ID,
}));
