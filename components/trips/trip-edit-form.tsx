"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import type { Trip } from "@/lib/types";

export function TripEditForm({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const { data, updateTrip } = useAppData();
  const [title, setTitle] = useState(trip.title);
  const [destinationsText, setDestinationsText] = useState(trip.destinations.join(", "));
  const [startDate, setStartDate] = useState(trip.startDate);
  const [endDate, setEndDate] = useState(trip.endDate);
  const [travelerIds, setTravelerIds] = useState<string[]>(trip.travelerIds);

  function toggleTraveler(id: string) {
    setTravelerIds((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  }

  function save() {
    updateTrip(trip.id, {
      title: title.trim() || trip.title,
      destinations: destinationsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      startDate,
      endDate,
      travelerIds,
    });
    onClose();
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-granite-800/10 bg-parchment-50 p-4">
      <div className="flex items-center justify-between">
        <p className="font-display text-base font-semibold text-granite-900">Edit trip details</p>
        <button onClick={onClose} className="rounded-full p-1 text-granite-400 hover:bg-granite-800/6">
          <X size={16} />
        </button>
      </div>

      <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
        />
      </label>
      <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
        Destinations
        <input
          value={destinationsText}
          onChange={(e) => setDestinationsText(e.target.value)}
          className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Start date
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          End date
          <input
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
      </div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">Travelers</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {data.travelers.map((traveler) => {
            const active = travelerIds.includes(traveler.id);
            return (
              <button
                key={traveler.id}
                type="button"
                onClick={() => toggleTraveler(traveler.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-wine-600/40 bg-wine-600 text-parchment-50"
                    : "border-granite-800/10 bg-parchment-100 text-granite-600"
                }`}
              >
                {traveler.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-1 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-full px-3 py-1.5 text-xs font-semibold text-granite-500 hover:bg-granite-800/6"
        >
          Cancel
        </button>
        <button
          onClick={save}
          className="rounded-full bg-wine-600 px-3.5 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
        >
          Save
        </button>
      </div>
    </div>
  );
}
