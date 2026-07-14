import { GRANITE_GRAPES_TRIP_ID, KYLE_ID, RACHEL_ID } from "@/lib/data/ids";
import type { PackingItem, PackingList } from "@/lib/types";

const TRIP_ID = GRANITE_GRAPES_TRIP_ID;

export const packingLists: PackingList[] = [
  { id: "kyle", tripId: TRIP_ID, travelerId: KYLE_ID, label: "Kyle", description: "Personal gear and layers." },
  { id: "rachel", tripId: TRIP_ID, travelerId: RACHEL_ID, label: "Rachel", description: "Personal gear and layers." },
  { id: "shared", tripId: TRIP_ID, label: "Shared", description: "Household items for the whole trip." },
  {
    id: "half-dome",
    tripId: TRIP_ID,
    label: "Half Dome Daypack",
    description: "Everything for cables day — pack the night before.",
  },
  {
    id: "freshen-up",
    tripId: TRIP_ID,
    label: "Arrival Freshen-Up Kit",
    description: "For the FAT layover between the flight and dinner at Saizon.",
  },
];

const rawItems: Record<string, Omit<PackingItem, "tripId" | "listId">[]> = {
  kyle: [
    { id: "kyle-1", label: "Hiking boots (broken in)", checked: true },
    { id: "kyle-2", label: "Moisture-wicking shirts (x4)", checked: true },
    { id: "kyle-3", label: "Quick-dry hiking pants", checked: false },
    { id: "kyle-4", label: "Packable rain shell", checked: false },
    { id: "kyle-5", label: "Wide-brim sun hat", checked: false },
    { id: "kyle-6", label: "Sunglasses + strap", checked: true },
    { id: "kyle-7", label: "Button-down for wine tastings (x2)", checked: false },
    { id: "kyle-8", label: "Belt", checked: false },
    { id: "kyle-9", label: "Swim trunks", checked: false },
    { id: "kyle-10", label: "Phone charger + battery pack", checked: true },
    { id: "kyle-11", label: "Trekking poles", checked: false, notes: "Check them or ship ahead." },
    { id: "kyle-12", label: "Casual shoes for Napa evenings", checked: false },
  ],
  rachel: [
    { id: "rachel-1", label: "Comfortable hiking shoes", checked: true },
    { id: "rachel-2", label: "Sundress for wine country (x2)", checked: false },
    { id: "rachel-3", label: "Layers for cold Yosemite mornings", checked: true },
    { id: "rachel-4", label: "Sun hat", checked: false },
    { id: "rachel-5", label: "Cardigan / wrap for dinners", checked: false },
    { id: "rachel-6", label: "Jewelry for nice dinners", checked: false },
    { id: "rachel-7", label: "Skincare + sunscreen", checked: true },
    { id: "rachel-8", label: "Swimsuit", checked: false },
    { id: "rachel-9", label: "Cross-body bag", checked: true },
    { id: "rachel-10", label: "Portable charger", checked: false },
    { id: "rachel-11", label: "Journal for tasting notes", checked: false },
  ],
  shared: [
    { id: "shared-1", label: "Passports / IDs", checked: true },
    { id: "shared-2", label: "Printed + digital reservation confirmations", checked: false },
    { id: "shared-3", label: "Cash for tastings & tips", checked: false },
    { id: "shared-4", label: "Reusable water bottles (x2)", checked: true },
    { id: "shared-5", label: "First aid kit", checked: true },
    { id: "shared-6", label: "Bug spray", checked: false },
    { id: "shared-7", label: "Car phone mount + charger", checked: false },
    { id: "shared-8", label: "Offline Yosemite maps downloaded", checked: false },
    { id: "shared-9", label: "Soft cooler bag for wine purchases", checked: false },
    { id: "shared-10", label: "Wine bottle protector sleeves", checked: false },
    { id: "shared-11", label: "Road trip snacks", checked: false },
    { id: "shared-12", label: "America the Beautiful park pass", checked: true },
    { id: "shared-13", label: "Camera", checked: true },
  ],
  "half-dome": [
    { id: "hd-1", label: "3+ liters water per person", checked: false },
    { id: "hd-2", label: "Electrolyte tablets", checked: false },
    { id: "hd-3", label: "Headlamp + spare batteries", checked: true },
    { id: "hd-4", label: "Gloves for the cables", checked: false, notes: "Grip gloves, not winter gloves." },
    { id: "hd-5", label: "High-calorie trail snacks", checked: false },
    { id: "hd-6", label: "Blister kit / moleskin", checked: false },
    { id: "hd-7", label: "Sunscreen + sunglasses", checked: false },
    { id: "hd-8", label: "Packable rain shell", checked: false },
    { id: "hd-9", label: "Extra socks", checked: false },
    { id: "hd-10", label: "Permit printout (physical copy required)", checked: false },
    { id: "hd-11", label: "Offline trail map / GPS", checked: false },
    { id: "hd-12", label: "Whistle", checked: false },
  ],
  "freshen-up": [
    { id: "fu-1", label: "Travel-size toiletries", checked: true },
    { id: "fu-2", label: "Deodorant", checked: true },
    { id: "fu-3", label: "Face wipes", checked: false },
    { id: "fu-4", label: "Change of shirt", checked: false },
    { id: "fu-5", label: "Travel mirror + hairbrush", checked: false },
    { id: "fu-6", label: "Breath mints", checked: false },
    { id: "fu-7", label: "Contact lens case / glasses cleaner", checked: false },
    { id: "fu-8", label: "Small tote for the plane clothes", checked: false },
  ],
};

export const packingItems: PackingItem[] = Object.entries(rawItems).flatMap(([listId, items]) =>
  items.map((item) => ({ ...item, tripId: TRIP_ID, listId }))
);
