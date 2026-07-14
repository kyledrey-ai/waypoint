"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { TravelerCard } from "@/components/travelers/traveler-card";

export function TravelersScreen() {
  const { data, addTraveler } = useAppData();
  const [name, setName] = useState("");

  function handleAdd() {
    if (!name.trim()) return;
    addTraveler(name.trim());
    setName("");
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          Who&rsquo;s coming
        </p>
        <h1 className="font-display text-2xl font-semibold text-granite-900">Travelers</h1>
        <p className="mt-1 text-sm text-granite-500">
          Reusable profiles — add anyone to any trip, and their packing preferences come along.
        </p>
      </div>

      <div className="flex gap-2 rounded-xl border border-granite-800/8 bg-parchment-50 p-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a traveler"
          className="flex-1 rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
        />
        <button
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded-lg bg-wine-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
        >
          <Plus size={13} />
          Add
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {data.travelers.map((traveler) => (
          <TravelerCard key={traveler.id} traveler={traveler} />
        ))}
      </div>
    </div>
  );
}
