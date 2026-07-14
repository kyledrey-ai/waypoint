import { KYLE_ID, RACHEL_ID } from "@/lib/data/ids";
import type { Traveler } from "@/lib/types";

export const travelers: Traveler[] = [
  {
    id: KYLE_ID,
    name: "Kyle",
    colorTag: "sky-slate",
    defaultPackingItems: [
      { id: "kyle-lib-1", label: "Hiking boots (broken in)", category: "Footwear" },
      { id: "kyle-lib-2", label: "Moisture-wicking shirts", category: "Clothing" },
      { id: "kyle-lib-3", label: "Quick-dry hiking pants", category: "Clothing" },
      { id: "kyle-lib-4", label: "Packable rain shell", category: "Clothing" },
      { id: "kyle-lib-5", label: "Wide-brim sun hat", category: "Accessories" },
      { id: "kyle-lib-6", label: "Sunglasses + strap", category: "Accessories" },
      { id: "kyle-lib-7", label: "Button-down for nice dinners", category: "Clothing" },
      { id: "kyle-lib-8", label: "Phone charger + battery pack", category: "Electronics" },
      { id: "kyle-lib-9", label: "Trekking poles", category: "Gear", notes: "Check them or ship ahead." },
    ],
  },
  {
    id: RACHEL_ID,
    name: "Rachel",
    colorTag: "wine",
    defaultPackingItems: [
      { id: "rachel-lib-1", label: "Comfortable hiking shoes", category: "Footwear" },
      { id: "rachel-lib-2", label: "Sundress", category: "Clothing" },
      { id: "rachel-lib-3", label: "Layers for cold mornings", category: "Clothing" },
      { id: "rachel-lib-4", label: "Sun hat", category: "Accessories" },
      { id: "rachel-lib-5", label: "Cardigan / wrap for dinners", category: "Clothing" },
      { id: "rachel-lib-6", label: "Skincare + sunscreen", category: "Toiletries" },
      { id: "rachel-lib-7", label: "Cross-body bag", category: "Accessories" },
      { id: "rachel-lib-8", label: "Portable charger", category: "Electronics" },
      { id: "rachel-lib-9", label: "Journal for tasting notes", category: "Gear" },
    ],
  },
];
