"use client";

import { useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { CategoryIcon } from "@/components/ui/category-icon";
import { favoriteCategoryToPin } from "@/lib/category-meta";
import type { Favorite } from "@/lib/types";

export function FavoriteCard({ favorite }: { favorite: Favorite }) {
  const { data, addFavoriteToTrip, removeFavorite } = useAppData();
  const eligibleTrips = data.trips.filter((t) => !t.isTemplate);
  const [tripId, setTripId] = useState(eligibleTrips[0]?.id ?? "");
  const days = data.itineraryDays
    .filter((d) => d.tripId === tripId)
    .sort((a, b) => a.date.localeCompare(b.date));
  const [dayId, setDayId] = useState(days[0]?.id ?? "");

  function handleTripChange(newTripId: string) {
    setTripId(newTripId);
    const newDays = data.itineraryDays
      .filter((d) => d.tripId === newTripId)
      .sort((a, b) => a.date.localeCompare(b.date));
    setDayId(newDays[0]?.id ?? "");
  }

  function handleAdd() {
    if (!tripId || !dayId) return;
    addFavoriteToTrip(favorite.id, tripId, dayId);
  }

  return (
    <li className="flex flex-col gap-2.5 rounded-xl border border-granite-800/8 bg-parchment-50 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          <CategoryIcon category={favoriteCategoryToPin(favorite.category)} size="sm" />
          <div className="min-w-0">
            <p className="font-display text-base font-semibold text-granite-900">{favorite.name}</p>
            {favorite.address && (
              <p className="flex items-center gap-1 text-xs text-granite-400">
                <MapPin size={11} />
                {favorite.address}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => removeFavorite(favorite.id)}
          aria-label={`Remove ${favorite.name} from favorites`}
          className="shrink-0 rounded-full p-1 text-granite-300 hover:text-wine-600"
        >
          <Trash2 size={14} />
        </button>
      </div>
      {favorite.notes && <p className="text-sm leading-relaxed text-granite-500">{favorite.notes}</p>}

      {eligibleTrips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={tripId}
            onChange={(e) => handleTripChange(e.target.value)}
            className="rounded-full border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-xs font-medium text-granite-700 focus:border-wine-500 focus:outline-none"
          >
            {eligibleTrips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <select
            value={dayId}
            onChange={(e) => setDayId(e.target.value)}
            className="rounded-full border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-xs font-medium text-granite-700 focus:border-wine-500 focus:outline-none"
          >
            {days.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <button
            onClick={handleAdd}
            disabled={!tripId || !dayId}
            className="inline-flex items-center gap-1.5 rounded-full bg-wine-600 px-3.5 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700 disabled:opacity-40"
          >
            <Plus size={13} />
            Add to itinerary
          </button>
        </div>
      ) : (
        <p className="text-xs text-granite-400">Create a trip first to add this somewhere.</p>
      )}
    </li>
  );
}
