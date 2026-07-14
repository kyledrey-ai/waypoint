import type { PackingLibraryItem } from "@/lib/types";

// General-purpose reusable items, independent of any one traveler's
// preferences — quick to drop into any trip's packing list.
export const packingLibraryItems: PackingLibraryItem[] = [
  { id: "lib-passport", label: "Passport / ID", category: "Documents" },
  { id: "lib-phone-charger", label: "Phone charger", category: "Electronics" },
  { id: "lib-portable-battery", label: "Portable battery pack", category: "Electronics" },
  { id: "lib-sunscreen", label: "Sunscreen", category: "Toiletries" },
  { id: "lib-water-bottle", label: "Reusable water bottle", category: "Gear" },
  { id: "lib-first-aid", label: "First aid kit", category: "Gear" },
  { id: "lib-rain-shell", label: "Packable rain shell", category: "Clothing" },
  { id: "lib-sunglasses", label: "Sunglasses", category: "Accessories" },
];
