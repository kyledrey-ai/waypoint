"use client";

import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import { newId } from "@/lib/id";
import { generateTripContent } from "@/lib/templates";
import { instantiateTripFromSource } from "@/lib/trip-instantiate";
import { createClient } from "@/lib/supabase/client";
import { insertTripBundle } from "@/lib/supabase/insert-trip-bundle";
import {
  mapFavorite,
  mapJournalEntry,
  mapPackingItem,
  mapPackingLibraryItem,
  mapPackingList,
  mapDocument,
  mapTraveler,
  toItineraryItemRow,
  toReservationRow,
  toTripRow,
} from "@/lib/supabase/mappers";
import type {
  AppData,
  AudibleCall,
  Favorite,
  ItineraryCategory,
  ItineraryItem,
  JournalEntry,
  PackingItem,
  PackingLibraryItem,
  PackingList,
  Reservation,
  Traveler,
  Trip,
  TripDocument,
  TripStatus,
  TripType,
} from "@/lib/types";
import { favoriteCategoryToPin } from "@/lib/category-meta";

type Action =
  | { type: "ITEM_UPDATED"; itemId: string; patch: Partial<ItineraryItem> }
  | { type: "ITEM_CREATED"; item: ItineraryItem }
  | { type: "ITEMS_REORDERED"; itemIds: string[] }
  | { type: "AUDIBLE_CALL_UPDATED"; callId: string; patch: Partial<AudibleCall> }
  | { type: "RESERVATION_UPDATED"; reservationId: string; patch: Partial<Reservation> }
  | { type: "PACKING_ITEM_UPDATED"; itemId: string; patch: Partial<PackingItem> }
  | { type: "PACKING_ITEM_CREATED"; item: PackingItem }
  | { type: "PACKING_LIST_CREATED"; list: PackingList; items: PackingItem[] }
  | { type: "JOURNAL_ENTRY_CREATED"; entry: JournalEntry }
  | { type: "DOCUMENT_CREATED"; document: TripDocument }
  | { type: "TRIP_BUNDLE_CREATED"; bundle: Awaited<ReturnType<typeof insertTripBundle>> }
  | { type: "TRIP_UPDATED"; tripId: string; patch: Partial<Trip> }
  | { type: "TRAVELER_CREATED"; traveler: Traveler }
  | { type: "TRAVELER_DEFAULT_ITEM_CREATED"; travelerId: string; item: PackingLibraryItem }
  | { type: "TRAVELER_DEFAULT_ITEM_REMOVED"; travelerId: string; itemId: string }
  | { type: "FAVORITE_CREATED"; favorite: Favorite }
  | { type: "FAVORITE_REMOVED"; favoriteId: string }
  | { type: "PACKING_LIBRARY_ITEM_CREATED"; item: PackingLibraryItem }
  | { type: "PACKING_LIBRARY_ITEM_REMOVED"; itemId: string };

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case "ITEM_UPDATED":
      return {
        ...state,
        itineraryItems: state.itineraryItems.map((item) =>
          item.id === action.itemId ? { ...item, ...action.patch } : item
        ),
      };

    case "ITEM_CREATED":
      return { ...state, itineraryItems: [...state.itineraryItems, action.item] };

    case "ITEMS_REORDERED": {
      const orderById = new Map(action.itemIds.map((id, index) => [id, index]));
      return {
        ...state,
        itineraryItems: state.itineraryItems.map((item) =>
          orderById.has(item.id) ? { ...item, order: orderById.get(item.id)! } : item
        ),
      };
    }

    case "AUDIBLE_CALL_UPDATED":
      return {
        ...state,
        audibleCalls: state.audibleCalls.map((c) =>
          c.id === action.callId ? { ...c, ...action.patch } : c
        ),
      };

    case "RESERVATION_UPDATED":
      return {
        ...state,
        reservations: state.reservations.map((r) =>
          r.id === action.reservationId ? { ...r, ...action.patch } : r
        ),
      };

    case "PACKING_ITEM_UPDATED":
      return {
        ...state,
        packingItems: state.packingItems.map((item) =>
          item.id === action.itemId ? { ...item, ...action.patch } : item
        ),
      };

    case "PACKING_ITEM_CREATED":
      return { ...state, packingItems: [...state.packingItems, action.item] };

    case "PACKING_LIST_CREATED":
      return {
        ...state,
        packingLists: [...state.packingLists, action.list],
        packingItems: [...state.packingItems, ...action.items],
      };

    case "JOURNAL_ENTRY_CREATED":
      return { ...state, journalEntries: [action.entry, ...state.journalEntries] };

    case "DOCUMENT_CREATED":
      return { ...state, documents: [action.document, ...state.documents] };

    case "TRIP_BUNDLE_CREATED":
      return {
        ...state,
        trips: [...state.trips, action.bundle.trip],
        itineraryDays: [...state.itineraryDays, ...action.bundle.days],
        itineraryItems: [...state.itineraryItems, ...action.bundle.items],
        reservations: [...state.reservations, ...action.bundle.reservations],
        packingLists: [...state.packingLists, ...action.bundle.packingLists],
        packingItems: [...state.packingItems, ...action.bundle.packingItems],
      };

    case "TRIP_UPDATED":
      return {
        ...state,
        trips: state.trips.map((t) => (t.id === action.tripId ? { ...t, ...action.patch } : t)),
      };

    case "TRAVELER_CREATED":
      return { ...state, travelers: [...state.travelers, action.traveler] };

    case "TRAVELER_DEFAULT_ITEM_CREATED":
      return {
        ...state,
        travelers: state.travelers.map((t) =>
          t.id === action.travelerId
            ? { ...t, defaultPackingItems: [...t.defaultPackingItems, action.item] }
            : t
        ),
      };

    case "TRAVELER_DEFAULT_ITEM_REMOVED":
      return {
        ...state,
        travelers: state.travelers.map((t) =>
          t.id === action.travelerId
            ? { ...t, defaultPackingItems: t.defaultPackingItems.filter((i) => i.id !== action.itemId) }
            : t
        ),
      };

    case "FAVORITE_CREATED":
      return { ...state, favorites: [action.favorite, ...state.favorites] };

    case "FAVORITE_REMOVED":
      return { ...state, favorites: state.favorites.filter((f) => f.id !== action.favoriteId) };

    case "PACKING_LIBRARY_ITEM_CREATED":
      return { ...state, packingLibraryItems: [...state.packingLibraryItems, action.item] };

    case "PACKING_LIBRARY_ITEM_REMOVED":
      return {
        ...state,
        packingLibraryItems: state.packingLibraryItems.filter((i) => i.id !== action.itemId),
      };

    default:
      return state;
  }
}

interface NewTripInput {
  title: string;
  destinations: string[];
  startDate: string;
  endDate: string;
  travelerIds: string[];
  tripType: TripType;
  status: TripStatus;
}

interface AppDataContextValue {
  data: AppData;
  toggleItemComplete: (itemId: string) => void;
  reorderItems: (itemIds: string[]) => void;
  updateItem: (itemId: string, patch: Partial<ItineraryItem>) => void;
  addAudibleCallToItinerary: (callId: string, dayId: string) => void;
  addFavoriteToTrip: (favoriteId: string, tripId: string, dayId: string) => void;
  updateReservation: (reservationId: string, patch: Partial<Reservation>) => void;
  togglePackingItem: (itemId: string) => void;
  addLibraryItemToList: (libraryItemId: string, tripId: string, listId: string) => void;
  copyPackingList: (sourceListId: string, targetTripId: string) => void;
  addTravelerPackingList: (tripId: string, travelerId: string) => void;
  addJournalEntry: (entry: JournalEntry) => void;
  addDocument: (document: TripDocument) => void;
  createTrip: (input: NewTripInput) => Promise<string | undefined>;
  createTripFromTemplate: (sourceTripId: string, input: NewTripInput) => Promise<string | undefined>;
  duplicateTrip: (tripId: string) => Promise<string | undefined>;
  saveAsTemplate: (tripId: string) => Promise<string | undefined>;
  updateTrip: (tripId: string, patch: Partial<Trip>) => void;
  setTripStatus: (tripId: string, status: TripStatus) => void;
  addTraveler: (name: string) => void;
  addTravelerDefaultItem: (travelerId: string, label: string, category?: string) => void;
  removeTravelerDefaultItem: (travelerId: string, itemId: string) => void;
  addFavorite: (favorite: Omit<Favorite, "id">) => void;
  removeFavorite: (favoriteId: string) => void;
  addPackingLibraryItem: (label: string, category?: string) => void;
  removePackingLibraryItem: (itemId: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const TRAVELER_COLORS: Traveler["colorTag"][] = ["wine", "moss", "sky-slate", "gold", "clay"];

function logFailure(action: string, error: unknown) {
  if (error) console.error(`[waypoint] ${action} failed to sync:`, error);
}

export function AppDataProvider({
  initialData,
  children,
}: {
  initialData: AppData;
  children: ReactNode;
}) {
  const [data, dispatch] = useReducer(reducer, initialData);
  const supabase = useMemo(() => createClient(), []);

  const value = useMemo<AppDataContextValue>(() => {
    async function createTrip(input: NewTripInput): Promise<string | undefined> {
      const tempId = newId("trip");
      const generated = generateTripContent(
        {
          id: tempId,
          startDate: input.startDate,
          endDate: input.endDate,
          tripType: input.tripType,
          travelerIds: input.travelerIds,
          destinations: input.destinations,
        },
        data.travelers
      );
      const trip: Trip = {
        id: tempId,
        title: input.title,
        destinations: input.destinations,
        startDate: input.startDate,
        endDate: input.endDate,
        travelerIds: input.travelerIds,
        tripType: input.tripType,
        status: input.status,
        tripRules: data.trips[0]?.tripRules ?? [],
        hotels: [],
        flights: [],
        isTemplate: false,
      };
      try {
        const bundle = await insertTripBundle(supabase, {
          trip,
          days: generated.itineraryDays,
          items: generated.itineraryItems,
          reservations: generated.reservations,
          packingLists: generated.packingLists,
          packingItems: generated.packingItems,
        });
        dispatch({ type: "TRIP_BUNDLE_CREATED", bundle });
        return bundle.trip.id;
      } catch (error) {
        logFailure("createTrip", error);
        return undefined;
      }
    }

    async function createTripFromTemplate(
      sourceTripId: string,
      input: NewTripInput
    ): Promise<string | undefined> {
      const bundle = instantiateTripFromSource(data, sourceTripId, {
        title: input.title,
        startDate: input.startDate,
        endDate: input.endDate,
        travelerIds: input.travelerIds,
        destinations: input.destinations,
        status: input.status,
        isTemplate: false,
      });
      if (!bundle) return undefined;
      try {
        const dbBundle = await insertTripBundle(supabase, bundle);
        dispatch({ type: "TRIP_BUNDLE_CREATED", bundle: dbBundle });
        return dbBundle.trip.id;
      } catch (error) {
        logFailure("createTripFromTemplate", error);
        return undefined;
      }
    }

    async function duplicateTrip(tripId: string): Promise<string | undefined> {
      const source = data.trips.find((t) => t.id === tripId);
      if (!source) return undefined;
      const bundle = instantiateTripFromSource(data, tripId, {
        title: `${source.title} (Copy)`,
        startDate: source.startDate,
        endDate: source.endDate,
        travelerIds: source.travelerIds,
        destinations: source.destinations,
        status: "draft",
        isTemplate: false,
      });
      if (!bundle) return undefined;
      try {
        const dbBundle = await insertTripBundle(supabase, bundle);
        dispatch({ type: "TRIP_BUNDLE_CREATED", bundle: dbBundle });
        return dbBundle.trip.id;
      } catch (error) {
        logFailure("duplicateTrip", error);
        return undefined;
      }
    }

    async function saveAsTemplate(tripId: string): Promise<string | undefined> {
      const source = data.trips.find((t) => t.id === tripId);
      if (!source) return undefined;
      const bundle = instantiateTripFromSource(data, tripId, {
        title: `${source.title} Template`,
        startDate: source.startDate,
        endDate: source.endDate,
        travelerIds: source.travelerIds,
        destinations: source.destinations,
        status: "draft",
        isTemplate: true,
      });
      if (!bundle) return undefined;
      try {
        const dbBundle = await insertTripBundle(supabase, bundle);
        dispatch({ type: "TRIP_BUNDLE_CREATED", bundle: dbBundle });
        return dbBundle.trip.id;
      } catch (error) {
        logFailure("saveAsTemplate", error);
        return undefined;
      }
    }

    async function toggleItemComplete(itemId: string) {
      const item = data.itineraryItems.find((i) => i.id === itemId);
      if (!item) return;
      dispatch({ type: "ITEM_UPDATED", itemId, patch: { completed: !item.completed } });
      const { error } = await supabase
        .from("itinerary_items")
        .update({ completed: !item.completed })
        .eq("id", itemId);
      logFailure("toggleItemComplete", error);
    }

    async function reorderItems(itemIds: string[]) {
      dispatch({ type: "ITEMS_REORDERED", itemIds });
      const results = await Promise.all(
        itemIds.map((id, index) => supabase.from("itinerary_items").update({ order: index }).eq("id", id))
      );
      results.forEach((r) => logFailure("reorderItems", r.error));
    }

    async function updateItem(itemId: string, patch: Partial<ItineraryItem>) {
      dispatch({ type: "ITEM_UPDATED", itemId, patch });
      const row = toItineraryItemRow(patch);
      if (Object.keys(row).length === 0) return;
      const { error } = await supabase.from("itinerary_items").update(row).eq("id", itemId);
      logFailure("updateItem", error);
    }

    async function addAudibleCallToItinerary(callId: string, dayId: string) {
      const call = data.audibleCalls.find((c) => c.id === callId);
      if (!call || call.addedToItinerary) return;
      const dayItems = data.itineraryItems.filter((i) => i.dayId === dayId);
      const { data: row, error } = await supabase
        .from("itinerary_items")
        .insert({
          trip_id: call.tripId,
          day_id: dayId,
          time: "Unscheduled",
          sort_key: 9999,
          title: call.name,
          category: "optional",
          address: call.address ?? null,
          location: call.location ?? null,
          notes: call.reason ?? null,
          booking_status: "unbooked",
          is_optional: true,
          completed: false,
          order: dayItems.length,
        })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addAudibleCallToItinerary", error);
        return;
      }
      const { error: updateError } = await supabase
        .from("audible_calls")
        .update({ added_to_itinerary: true })
        .eq("id", callId);
      logFailure("addAudibleCallToItinerary (flag)", updateError);

      dispatch({
        type: "ITEM_CREATED",
        item: {
          id: row.id,
          tripId: row.trip_id,
          dayId: row.day_id,
          time: row.time,
          sortKey: row.sort_key,
          title: row.title,
          category: row.category,
          address: row.address ?? undefined,
          location: row.location ?? undefined,
          notes: row.notes ?? undefined,
          bookingStatus: row.booking_status,
          isOptional: row.is_optional,
          completed: row.completed,
          order: row.order,
        },
      });
      dispatch({ type: "AUDIBLE_CALL_UPDATED", callId, patch: { addedToItinerary: true } });
    }

    async function addFavoriteToTrip(favoriteId: string, tripId: string, dayId: string) {
      const favorite = data.favorites.find((f) => f.id === favoriteId);
      if (!favorite) return;
      const dayItems = data.itineraryItems.filter((i) => i.dayId === dayId);
      const { data: row, error } = await supabase
        .from("itinerary_items")
        .insert({
          trip_id: tripId,
          day_id: dayId,
          time: "Unscheduled",
          sort_key: 9999,
          title: favorite.name,
          category: favoriteCategoryToPin(favorite.category) as ItineraryCategory,
          address: favorite.address ?? null,
          location: favorite.location ?? null,
          notes: favorite.notes ?? null,
          booking_status: "unbooked",
          is_optional: true,
          completed: false,
          order: dayItems.length,
        })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addFavoriteToTrip", error);
        return;
      }
      dispatch({
        type: "ITEM_CREATED",
        item: {
          id: row.id,
          tripId: row.trip_id,
          dayId: row.day_id,
          time: row.time,
          sortKey: row.sort_key,
          title: row.title,
          category: row.category,
          address: row.address ?? undefined,
          location: row.location ?? undefined,
          notes: row.notes ?? undefined,
          bookingStatus: row.booking_status,
          isOptional: row.is_optional,
          completed: row.completed,
          order: row.order,
        },
      });
    }

    async function updateReservation(reservationId: string, patch: Partial<Reservation>) {
      dispatch({ type: "RESERVATION_UPDATED", reservationId, patch });
      const row = toReservationRow(patch);
      if (Object.keys(row).length === 0) return;
      const { error } = await supabase.from("reservations").update(row).eq("id", reservationId);
      logFailure("updateReservation", error);
    }

    async function togglePackingItem(itemId: string) {
      const item = data.packingItems.find((i) => i.id === itemId);
      if (!item) return;
      dispatch({ type: "PACKING_ITEM_UPDATED", itemId, patch: { checked: !item.checked } });
      const { error } = await supabase
        .from("packing_items")
        .update({ checked: !item.checked })
        .eq("id", itemId);
      logFailure("togglePackingItem", error);
    }

    async function addLibraryItemToList(libraryItemId: string, tripId: string, listId: string) {
      const libItem = data.packingLibraryItems.find((i) => i.id === libraryItemId);
      if (!libItem) return;
      const { data: row, error } = await supabase
        .from("packing_items")
        .insert({
          trip_id: tripId,
          list_id: listId,
          label: libItem.label,
          checked: false,
          notes: libItem.notes ?? null,
          library_item_id: libItem.id,
        })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addLibraryItemToList", error);
        return;
      }
      dispatch({ type: "PACKING_ITEM_CREATED", item: mapPackingItem(row) });
    }

    async function copyPackingList(sourceListId: string, targetTripId: string) {
      const sourceList = data.packingLists.find((l) => l.id === sourceListId);
      if (!sourceList) return;
      const sourceItems = data.packingItems.filter((i) => i.listId === sourceListId);
      const { data: listRow, error: listError } = await supabase
        .from("packing_lists")
        .insert({
          trip_id: targetTripId,
          traveler_id: null,
          label: sourceList.label,
          description: sourceList.description,
        })
        .select("*")
        .single();
      if (listError || !listRow) {
        logFailure("copyPackingList", listError);
        return;
      }
      let items: PackingItem[] = [];
      if (sourceItems.length > 0) {
        const { data: itemRows, error: itemsError } = await supabase
          .from("packing_items")
          .insert(
            sourceItems.map((item) => ({
              trip_id: targetTripId,
              list_id: listRow.id,
              label: item.label,
              checked: false,
              notes: item.notes ?? null,
              library_item_id: item.libraryItemId ?? null,
            }))
          )
          .select("*");
        logFailure("copyPackingList (items)", itemsError);
        items = (itemRows ?? []).map(mapPackingItem);
      }
      dispatch({ type: "PACKING_LIST_CREATED", list: mapPackingList(listRow), items });
    }

    async function addTravelerPackingList(tripId: string, travelerId: string) {
      const traveler = data.travelers.find((t) => t.id === travelerId);
      if (!traveler) return;
      const alreadyHasList = data.packingLists.some(
        (l) => l.tripId === tripId && l.travelerId === travelerId
      );
      if (alreadyHasList) return;
      const { data: listRow, error: listError } = await supabase
        .from("packing_lists")
        .insert({
          trip_id: tripId,
          traveler_id: traveler.id,
          label: traveler.name,
          description: "Personal gear and layers.",
        })
        .select("*")
        .single();
      if (listError || !listRow) {
        logFailure("addTravelerPackingList", listError);
        return;
      }
      let items: PackingItem[] = [];
      if (traveler.defaultPackingItems.length > 0) {
        const { data: itemRows, error: itemsError } = await supabase
          .from("packing_items")
          .insert(
            traveler.defaultPackingItems.map((libItem) => ({
              trip_id: tripId,
              list_id: listRow.id,
              label: libItem.label,
              checked: false,
              notes: libItem.notes ?? null,
              library_item_id: libItem.id,
            }))
          )
          .select("*");
        logFailure("addTravelerPackingList (items)", itemsError);
        items = (itemRows ?? []).map(mapPackingItem);
      }
      dispatch({ type: "PACKING_LIST_CREATED", list: mapPackingList(listRow), items });
    }

    async function addJournalEntry(entry: JournalEntry) {
      const { data: row, error } = await supabase
        .from("journal_entries")
        .insert({
          trip_id: entry.tripId,
          title: entry.title,
          category: entry.category ?? null,
          date: entry.date,
          rating: entry.rating,
          highlight: entry.highlight,
          notes: entry.notes,
          purchased: entry.purchased,
          price: entry.price ?? null,
          would_repeat: entry.wouldRepeat,
        })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addJournalEntry", error);
        return;
      }
      dispatch({ type: "JOURNAL_ENTRY_CREATED", entry: mapJournalEntry(row) });
    }

    async function addDocument(document: TripDocument) {
      const { data: row, error } = await supabase
        .from("documents")
        .insert({
          trip_id: document.tripId,
          title: document.title,
          url: document.url ?? null,
          category: document.category,
          notes: document.notes ?? null,
        })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addDocument", error);
        return;
      }
      dispatch({ type: "DOCUMENT_CREATED", document: mapDocument(row) });
    }

    async function updateTrip(tripId: string, patch: Partial<Trip>) {
      dispatch({ type: "TRIP_UPDATED", tripId, patch });
      const row = toTripRow(patch);
      if (Object.keys(row).length > 0) {
        const { error } = await supabase.from("trips").update(row).eq("id", tripId);
        logFailure("updateTrip", error);
      }
      if (patch.travelerIds) {
        const { error: deleteError } = await supabase
          .from("trip_travelers")
          .delete()
          .eq("trip_id", tripId);
        logFailure("updateTrip (clear travelers)", deleteError);
        if (patch.travelerIds.length > 0) {
          const { error: insertError } = await supabase
            .from("trip_travelers")
            .insert(patch.travelerIds.map((travelerId) => ({ trip_id: tripId, traveler_id: travelerId })));
          logFailure("updateTrip (set travelers)", insertError);
        }
      }
    }

    async function setTripStatus(tripId: string, status: TripStatus) {
      await updateTrip(tripId, { status });
    }

    async function addTraveler(name: string) {
      const { data: row, error } = await supabase
        .from("travelers")
        .insert({
          name,
          color_tag: TRAVELER_COLORS[data.travelers.length % TRAVELER_COLORS.length],
        })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addTraveler", error);
        return;
      }
      dispatch({ type: "TRAVELER_CREATED", traveler: mapTraveler(row, []) });
    }

    async function addTravelerDefaultItem(travelerId: string, label: string, category?: string) {
      const { data: row, error } = await supabase
        .from("traveler_default_items")
        .insert({ traveler_id: travelerId, label, category: category ?? null })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addTravelerDefaultItem", error);
        return;
      }
      dispatch({
        type: "TRAVELER_DEFAULT_ITEM_CREATED",
        travelerId,
        item: { id: row.id, label: row.label, category: row.category ?? undefined, notes: row.notes ?? undefined },
      });
    }

    async function removeTravelerDefaultItem(travelerId: string, itemId: string) {
      dispatch({ type: "TRAVELER_DEFAULT_ITEM_REMOVED", travelerId, itemId });
      const { error } = await supabase.from("traveler_default_items").delete().eq("id", itemId);
      logFailure("removeTravelerDefaultItem", error);
    }

    async function addFavorite(favorite: Omit<Favorite, "id">) {
      const { data: row, error } = await supabase
        .from("favorites")
        .insert({
          name: favorite.name,
          category: favorite.category,
          address: favorite.address ?? null,
          location: favorite.location ?? null,
          notes: favorite.notes ?? null,
          source_trip_id: favorite.sourceTripId ?? null,
        })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addFavorite", error);
        return;
      }
      dispatch({ type: "FAVORITE_CREATED", favorite: mapFavorite(row) });
    }

    async function removeFavorite(favoriteId: string) {
      dispatch({ type: "FAVORITE_REMOVED", favoriteId });
      const { error } = await supabase.from("favorites").delete().eq("id", favoriteId);
      logFailure("removeFavorite", error);
    }

    async function addPackingLibraryItem(label: string, category?: string) {
      const { data: row, error } = await supabase
        .from("packing_library_items")
        .insert({ label, category: category ?? null })
        .select("*")
        .single();
      if (error || !row) {
        logFailure("addPackingLibraryItem", error);
        return;
      }
      dispatch({ type: "PACKING_LIBRARY_ITEM_CREATED", item: mapPackingLibraryItem(row) });
    }

    async function removePackingLibraryItem(itemId: string) {
      dispatch({ type: "PACKING_LIBRARY_ITEM_REMOVED", itemId });
      const { error } = await supabase.from("packing_library_items").delete().eq("id", itemId);
      logFailure("removePackingLibraryItem", error);
    }

    return {
      data,
      toggleItemComplete,
      reorderItems,
      updateItem,
      addAudibleCallToItinerary,
      addFavoriteToTrip,
      updateReservation,
      togglePackingItem,
      addLibraryItemToList,
      copyPackingList,
      addTravelerPackingList,
      addJournalEntry,
      addDocument,
      createTrip,
      createTripFromTemplate,
      duplicateTrip,
      saveAsTemplate,
      updateTrip,
      setTripStatus,
      addTraveler,
      addTravelerDefaultItem,
      removeTravelerDefaultItem,
      addFavorite,
      removeFavorite,
      addPackingLibraryItem,
      removePackingLibraryItem,
    };
  }, [data, supabase]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within an AppDataProvider");
  return ctx;
}
