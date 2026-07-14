"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import type { PackingLibraryItem } from "@/lib/types";

export function PackingLibraryItemRow({ item }: { item: PackingLibraryItem }) {
  const { data, addLibraryItemToList, removePackingLibraryItem } = useAppData();
  const eligibleTrips = data.trips.filter((t) => !t.isTemplate);
  const [tripId, setTripId] = useState(eligibleTrips[0]?.id ?? "");
  const lists = data.packingLists.filter((l) => l.tripId === tripId);
  const [listId, setListId] = useState(lists[0]?.id ?? "");

  function handleTripChange(newTripId: string) {
    setTripId(newTripId);
    const newLists = data.packingLists.filter((l) => l.tripId === newTripId);
    setListId(newLists[0]?.id ?? "");
  }

  function handleAdd() {
    if (!tripId || !listId) return;
    addLibraryItemToList(item.id, tripId, listId);
  }

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-granite-800/8 bg-parchment-50 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-granite-800">{item.label}</p>
          {item.category && <p className="text-xs text-granite-400">{item.category}</p>}
        </div>
        <button
          onClick={() => removePackingLibraryItem(item.id)}
          aria-label={`Remove ${item.label}`}
          className="shrink-0 rounded-full p-1 text-granite-300 hover:text-wine-600"
        >
          <Trash2 size={14} />
        </button>
      </div>
      {eligibleTrips.length > 0 && lists.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={tripId}
            onChange={(e) => handleTripChange(e.target.value)}
            className="rounded-full border border-granite-800/15 bg-parchment-100 px-2.5 py-1 text-xs font-medium text-granite-700 focus:border-wine-500 focus:outline-none"
          >
            {eligibleTrips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <select
            value={listId}
            onChange={(e) => setListId(e.target.value)}
            className="rounded-full border border-granite-800/15 bg-parchment-100 px-2.5 py-1 text-xs font-medium text-granite-700 focus:border-wine-500 focus:outline-none"
          >
            {lists.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
          <button
            onClick={handleAdd}
            disabled={!tripId || !listId}
            className="inline-flex items-center gap-1 rounded-full bg-wine-600 px-3 py-1 text-xs font-semibold text-parchment-50 hover:bg-wine-700 disabled:opacity-40"
          >
            <Plus size={12} />
            Add
          </button>
        </div>
      ) : (
        <p className="text-xs text-granite-400">No packing lists to add this to yet.</p>
      )}
    </li>
  );
}
