import { GRANITE_GRAPES_TRIP_ID } from "@/lib/data/ids";
import type { TripDocument } from "@/lib/types";

export const documents: TripDocument[] = [
  {
    id: "doc-1",
    tripId: GRANITE_GRAPES_TRIP_ID,
    title: "Half Dome permit application",
    url: "https://www.recreation.gov/permits/234653",
    category: "reference",
    notes: "Apply in the preseason lottery, then watch daily cancellations.",
  },
  {
    id: "doc-2",
    tripId: GRANITE_GRAPES_TRIP_ID,
    title: "Rental car confirmation",
    category: "confirmation",
    notes: "Picked up and dropped off at FAT.",
  },
];
