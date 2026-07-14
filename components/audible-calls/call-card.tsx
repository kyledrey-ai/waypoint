"use client";

import { useState } from "react";
import { Check, Heart, MapPin, Plus } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { guessFavoriteCategory } from "@/lib/category-meta";
import { cn } from "@/lib/cn";
import type { AudibleCall, ItineraryDay } from "@/lib/types";

export function CallCard({ call, days }: { call: AudibleCall; days: ItineraryDay[] }) {
  const { addAudibleCallToItinerary, addFavorite, data } = useAppData();
  const [dayId, setDayId] = useState(days[0]?.id ?? "");

  const isFavorited = data.favorites.some(
    (f) => f.name === call.name && f.sourceTripId === call.tripId
  );

  function handleAdd() {
    if (!dayId) return;
    addAudibleCallToItinerary(call.id, dayId);
  }

  function handleFavorite() {
    if (isFavorited) return;
    addFavorite({
      name: call.name,
      category: guessFavoriteCategory(call.category),
      address: call.address,
      location: call.location,
      notes: call.reason,
      sourceTripId: call.tripId,
    });
  }

  return (
    <li className="flex flex-col gap-2.5 rounded-xl border border-granite-800/8 bg-parchment-50 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-gold-600">
            {call.category}
          </span>
          <p className="font-display text-base font-semibold text-granite-900">{call.name}</p>
        </div>
        <button
          onClick={handleFavorite}
          disabled={isFavorited}
          aria-label="Save to favorites"
          className={cn(
            "shrink-0 rounded-full p-1.5",
            isFavorited ? "text-wine-600" : "text-granite-300 hover:text-wine-500"
          )}
        >
          <Heart size={16} className={isFavorited ? "fill-wine-500" : ""} />
        </button>
      </div>
      <p className="text-sm leading-relaxed text-granite-500">{call.reason}</p>
      <p className="flex items-center gap-1 text-xs text-granite-400">
        <MapPin size={11} />
        {call.address}
      </p>

      {call.addedToItinerary ? (
        <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-moss-500/12 px-3.5 py-1.5 text-xs font-semibold text-moss-700">
          <Check size={13} />
          Added to itinerary
        </span>
      ) : (
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <select
            value={dayId}
            onChange={(e) => setDayId(e.target.value)}
            className="rounded-full border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-xs font-medium text-granite-700 focus:border-wine-500 focus:outline-none"
          >
            {days.map((day) => (
              <option key={day.id} value={day.id}>
                {day.label}
              </option>
            ))}
          </select>
          <button
            onClick={handleAdd}
            disabled={!dayId}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-wine-600 px-3.5 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700 disabled:opacity-40"
          >
            <Plus size={13} />
            Add to itinerary
          </button>
        </div>
      )}
    </li>
  );
}
