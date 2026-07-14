import { GRANITE_GRAPES_TRIP_ID } from "@/lib/data/ids";
import type { Favorite } from "@/lib/types";

export const favorites: Favorite[] = [
  {
    id: "fav-far-niente",
    name: "Far Niente",
    category: "wine",
    address: "1350 Acacia Dr, Oakville, CA 94562",
    location: { lat: 38.4407, lng: -122.4079 },
    notes: "Tasting & cave tour — worth building a whole afternoon around.",
    sourceTripId: GRANITE_GRAPES_TRIP_ID,
  },
  {
    id: "fav-model-bakery",
    name: "Model Bakery",
    category: "food",
    address: "1357 Main St, St Helena, CA 94574",
    location: { lat: 38.5052, lng: -122.4703 },
    notes: "English muffins are worth the detour on any Napa trip.",
    sourceTripId: GRANITE_GRAPES_TRIP_ID,
  },
];
