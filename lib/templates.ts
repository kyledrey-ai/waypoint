import { newId } from "@/lib/id";
import { isoDatesInRange } from "@/lib/date-range";
import type {
  ItineraryCategory,
  ItineraryDay,
  ItineraryItem,
  BookingStatus,
  PackingItem,
  PackingList,
  Reservation,
  ReservationCategory,
  Traveler,
  TripType,
} from "@/lib/types";

interface ItemSeed {
  time: string;
  sortKey: number;
  title: string;
  category: ItineraryCategory;
  notes?: string;
  bookingStatus: BookingStatus;
  isOptional: boolean;
}

interface DayPattern {
  first: ItemSeed[];
  middle: ItemSeed[];
  last: ItemSeed[];
}

interface DaySummaries {
  single: string;
  first: string;
  middle: string;
  last: string;
}

interface ReservationSeed {
  venue: string;
  category: ReservationCategory;
  notes?: string;
  dayOffset: "start" | "middle" | "end";
}

interface SpecialtyList {
  label: string;
  description: string;
  items: string[];
}

interface TemplateDefinition {
  daySummaries: DaySummaries;
  dayPattern: DayPattern;
  reservationSeeds: ReservationSeed[];
  sharedPackingItems: string[];
  specialtyList?: SpecialtyList;
}

const TEMPLATE_DEFINITIONS: Record<TripType, TemplateDefinition> = {
  "road-trip": {
    daySummaries: {
      single: "A quick out-and-back.",
      first: "Load up and hit the road.",
      middle: "Drive, explore, repeat.",
      last: "Last leg — head for home.",
    },
    dayPattern: {
      first: [
        { time: "9:00 AM", sortKey: 540, title: "Depart", category: "travel", bookingStatus: "unbooked", isOptional: false },
      ],
      middle: [
        { time: "10:00 AM", sortKey: 600, title: "Drive to next stop", category: "travel", bookingStatus: "unbooked", isOptional: false },
        { time: "3:00 PM", sortKey: 900, title: "Explore the area", category: "optional", bookingStatus: "unbooked", isOptional: true },
      ],
      last: [
        { time: "10:00 AM", sortKey: 600, title: "Pack up and head home", category: "travel", bookingStatus: "unbooked", isOptional: false },
      ],
    },
    reservationSeeds: [
      { venue: "Rental car", category: "activity", dayOffset: "start" },
      { venue: "First night lodging", category: "lodging", dayOffset: "start" },
    ],
    sharedPackingItems: ["Car charger", "Offline maps downloaded", "Snacks for the road", "Roadside emergency kit"],
    specialtyList: {
      label: "Car Essentials",
      description: "Grab-and-go for the road.",
      items: ["Phone mount", "Sunglasses", "Road trip playlist queued up", "Small cooler"],
    },
  },
  "national-parks": {
    daySummaries: {
      single: "A quick park visit.",
      first: "Arrive and get oriented.",
      middle: "Trailheads and big views.",
      last: "Check out and head home.",
    },
    dayPattern: {
      first: [
        { time: "3:00 PM", sortKey: 900, title: "Arrive & check in", category: "lodging", bookingStatus: "unbooked", isOptional: false },
      ],
      middle: [
        {
          time: "8:00 AM",
          sortKey: 480,
          title: "Morning hike",
          category: "hike",
          bookingStatus: "pending",
          isOptional: false,
          notes: "Check permit requirements.",
        },
        { time: "4:00 PM", sortKey: 960, title: "Scenic viewpoint", category: "sight", bookingStatus: "unbooked", isOptional: true },
      ],
      last: [
        { time: "10:00 AM", sortKey: 600, title: "Check out & head home", category: "travel", bookingStatus: "unbooked", isOptional: false },
      ],
    },
    reservationSeeds: [
      { venue: "Park entry permit", category: "activity", dayOffset: "start" },
      { venue: "Lodging inside or near the park", category: "lodging", dayOffset: "start" },
      { venue: "Guided hike / permit lottery", category: "activity", dayOffset: "middle" },
    ],
    sharedPackingItems: ["Bear spray / bear canister (if required)", "Offline trail maps", "America the Beautiful park pass"],
    specialtyList: {
      label: "Trailhead Daypack",
      description: "Grab this whenever a hike is on the plan.",
      items: ["Water", "Trail snacks", "Headlamp", "Rain shell", "Sunscreen"],
    },
  },
  "food-wine": {
    daySummaries: {
      single: "A day built around the table.",
      first: "Settle in.",
      middle: "Tastings and a table worth booking.",
      last: "One more pour before you go.",
    },
    dayPattern: {
      first: [
        { time: "4:00 PM", sortKey: 960, title: "Check in", category: "lodging", bookingStatus: "unbooked", isOptional: false },
        { time: "7:00 PM", sortKey: 1140, title: "Dinner", category: "food", bookingStatus: "unbooked", isOptional: false },
      ],
      middle: [
        { time: "11:30 AM", sortKey: 690, title: "Winery tasting", category: "wine", bookingStatus: "pending", isOptional: false },
        { time: "7:00 PM", sortKey: 1140, title: "Dinner reservation", category: "food", bookingStatus: "pending", isOptional: false },
      ],
      last: [
        { time: "11:00 AM", sortKey: 660, title: "Check out", category: "lodging", bookingStatus: "unbooked", isOptional: false },
      ],
    },
    reservationSeeds: [
      { venue: "Winery tasting #1", category: "wine", dayOffset: "middle" },
      { venue: "Dinner reservation", category: "food", dayOffset: "middle" },
      { venue: "Cooking class (optional)", category: "activity", dayOffset: "end" },
    ],
    sharedPackingItems: ["Wine bottle protector sleeves", "Cash for tastings", "Soft cooler bag"],
  },
  international: {
    daySummaries: {
      single: "A whirlwind day abroad.",
      first: "Wheels down in a new country.",
      middle: "See the sights.",
      last: "One last look before the flight home.",
    },
    dayPattern: {
      first: [
        { time: "10:00 AM", sortKey: 600, title: "Flight arrival", category: "travel", bookingStatus: "unbooked", isOptional: false },
        { time: "3:00 PM", sortKey: 900, title: "Check in", category: "lodging", bookingStatus: "unbooked", isOptional: false },
      ],
      middle: [
        { time: "10:00 AM", sortKey: 600, title: "Sightseeing", category: "sight", bookingStatus: "unbooked", isOptional: true },
        { time: "7:00 PM", sortKey: 1140, title: "Dinner", category: "food", bookingStatus: "unbooked", isOptional: true },
      ],
      last: [
        { time: "11:00 AM", sortKey: 660, title: "Check out", category: "lodging", bookingStatus: "unbooked", isOptional: false },
        { time: "6:00 PM", sortKey: 1080, title: "Flight departure", category: "travel", bookingStatus: "unbooked", isOptional: false },
      ],
    },
    reservationSeeds: [
      { venue: "Flights", category: "activity", dayOffset: "start" },
      { venue: "Travel insurance", category: "activity", dayOffset: "start" },
      { venue: "First night lodging", category: "lodging", dayOffset: "start" },
      { venue: "Airport transfer", category: "activity", dayOffset: "end" },
    ],
    sharedPackingItems: ["Passports", "Travel adapter", "Copies of important documents", "Local currency"],
    specialtyList: {
      label: "Travel Documents Pouch",
      description: "Everything border control might ask for.",
      items: ["Passport", "Visa printout", "Boarding passes", "Travel insurance card", "Emergency contacts card"],
    },
  },
  "weekend-getaway": {
    daySummaries: {
      single: "In and out in a day.",
      first: "Arrive and unwind.",
      middle: "No agenda — just enjoy it.",
      last: "Check out and head home.",
    },
    dayPattern: {
      first: [
        { time: "4:00 PM", sortKey: 960, title: "Arrive & check in", category: "lodging", bookingStatus: "unbooked", isOptional: false },
        { time: "7:00 PM", sortKey: 1140, title: "Dinner", category: "food", bookingStatus: "unbooked", isOptional: false },
      ],
      middle: [
        { time: "11:00 AM", sortKey: 660, title: "Open — whatever sounds good", category: "optional", bookingStatus: "unbooked", isOptional: true },
      ],
      last: [
        { time: "11:00 AM", sortKey: 660, title: "Check out", category: "lodging", bookingStatus: "unbooked", isOptional: false },
        { time: "1:00 PM", sortKey: 780, title: "Head home", category: "travel", bookingStatus: "unbooked", isOptional: false },
      ],
    },
    reservationSeeds: [
      { venue: "Hotel", category: "lodging", dayOffset: "start" },
      { venue: "Dinner reservation", category: "food", dayOffset: "start" },
    ],
    sharedPackingItems: ["Phone charger", "Toiletries bag"],
  },
  blank: {
    daySummaries: { single: "", first: "", middle: "", last: "" },
    dayPattern: { first: [], middle: [], last: [] },
    reservationSeeds: [],
    sharedPackingItems: [],
  },
};

export interface GeneratedTripContent {
  itineraryDays: ItineraryDay[];
  itineraryItems: ItineraryItem[];
  reservations: Reservation[];
  packingLists: PackingList[];
  packingItems: PackingItem[];
}

interface TripSeedInput {
  id: string;
  startDate: string;
  endDate: string;
  tripType: TripType;
  travelerIds: string[];
  destinations: string[];
}

export function generateTripContent(trip: TripSeedInput, allTravelers: Traveler[]): GeneratedTripContent {
  const def = TEMPLATE_DEFINITIONS[trip.tripType];
  const dates = isoDatesInRange(trip.startDate, trip.endDate);
  const location = trip.destinations.filter(Boolean).join(" · ") || "Somewhere new";

  const itineraryDays: ItineraryDay[] = [];
  const itineraryItems: ItineraryItem[] = [];

  dates.forEach((date, index) => {
    const dayId = newId("day");
    const total = dates.length;
    const isFirst = index === 0;
    const isLast = index === total - 1;

    const seeds =
      total === 1
        ? [...def.dayPattern.first, ...def.dayPattern.last]
        : isFirst
          ? def.dayPattern.first
          : isLast
            ? def.dayPattern.last
            : def.dayPattern.middle;

    const summary =
      total === 1 ? def.daySummaries.single : isFirst ? def.daySummaries.first : isLast ? def.daySummaries.last : def.daySummaries.middle;

    itineraryDays.push({
      id: dayId,
      tripId: trip.id,
      date,
      label: `Day ${index + 1}`,
      location,
      summary,
    });

    seeds.forEach((seed, seedIndex) => {
      itineraryItems.push({
        id: newId("item"),
        tripId: trip.id,
        dayId,
        time: seed.time,
        sortKey: seed.sortKey,
        title: seed.title,
        category: seed.category,
        notes: seed.notes,
        address: location,
        bookingStatus: seed.bookingStatus,
        isOptional: seed.isOptional,
        completed: false,
        order: seedIndex,
      });
    });
  });

  const startDate = dates[0];
  const endDate = dates[dates.length - 1];
  const middleDate = dates[Math.min(dates.length - 1, Math.floor(dates.length / 2))];

  const reservations: Reservation[] = def.reservationSeeds.map((seed) => ({
    id: newId("res"),
    tripId: trip.id,
    venue: seed.venue,
    date: seed.dayOffset === "start" ? startDate : seed.dayOffset === "end" ? endDate : middleDate,
    status: "needs-booking",
    category: seed.category,
    notes: seed.notes,
  }));

  const packingLists: PackingList[] = [];
  const packingItems: PackingItem[] = [];

  const sharedListId = newId("list");
  packingLists.push({ id: sharedListId, tripId: trip.id, label: "Shared", description: "Trip-wide items." });
  def.sharedPackingItems.forEach((label) => {
    packingItems.push({ id: newId("pack"), tripId: trip.id, listId: sharedListId, label, checked: false });
  });

  if (def.specialtyList) {
    const specialtyId = newId("list");
    packingLists.push({
      id: specialtyId,
      tripId: trip.id,
      label: def.specialtyList.label,
      description: def.specialtyList.description,
    });
    def.specialtyList.items.forEach((label) => {
      packingItems.push({ id: newId("pack"), tripId: trip.id, listId: specialtyId, label, checked: false });
    });
  }

  trip.travelerIds.forEach((travelerId) => {
    const traveler = allTravelers.find((t) => t.id === travelerId);
    if (!traveler) return;
    const listId = newId("list");
    packingLists.push({
      id: listId,
      tripId: trip.id,
      travelerId: traveler.id,
      label: traveler.name,
      description: "Personal gear and layers.",
    });
    traveler.defaultPackingItems.forEach((libItem) => {
      packingItems.push({
        id: newId("pack"),
        tripId: trip.id,
        listId,
        label: libItem.label,
        checked: false,
        notes: libItem.notes,
        libraryItemId: libItem.id,
      });
    });
  });

  return { itineraryDays, itineraryItems, reservations, packingLists, packingItems };
}
