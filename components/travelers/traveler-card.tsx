"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { Card, CardEyebrow } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { Traveler } from "@/lib/types";

const COLOR_BG: Record<Traveler["colorTag"], string> = {
  wine: "bg-wine-600",
  moss: "bg-moss-600",
  "sky-slate": "bg-sky-slate-600",
  gold: "bg-gold-500",
  clay: "bg-clay-500",
};

export function TravelerCard({ traveler }: { traveler: Traveler }) {
  const { addTravelerDefaultItem, removeTravelerDefaultItem } = useAppData();
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState("");

  function submit() {
    if (!label.trim()) return;
    addTravelerDefaultItem(traveler.id, label.trim(), category.trim() || undefined);
    setLabel("");
    setCategory("");
    setShowForm(false);
  }

  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-base font-semibold text-parchment-50",
            COLOR_BG[traveler.colorTag]
          )}
        >
          {traveler.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <p className="font-display text-lg font-semibold text-granite-900">{traveler.name}</p>
          <p className="text-xs text-granite-400">
            {traveler.defaultPackingItems.length} default packing item
            {traveler.defaultPackingItems.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between">
          <CardEyebrow>Default packing preferences</CardEyebrow>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-wine-600 hover:text-wine-700"
          >
            {showForm ? <X size={13} /> : <Plus size={13} />}
            {showForm ? "Cancel" : "Add"}
          </button>
        </div>

        {showForm && (
          <div className="mt-2 flex flex-col gap-2 rounded-xl border border-granite-800/10 p-3">
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Item"
              className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category (optional)"
              className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
            <button
              onClick={submit}
              className="rounded-full bg-wine-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
            >
              Save
            </button>
          </div>
        )}

        {traveler.defaultPackingItems.length === 0 ? (
          <p className="mt-2 text-sm text-granite-400">
            Nothing saved yet — items added here become the starting packing list whenever{" "}
            {traveler.name} joins a trip.
          </p>
        ) : (
          <ul className="mt-2 flex flex-col divide-y divide-granite-800/6">
            {traveler.defaultPackingItems.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-granite-800">{item.label}</p>
                  {item.category && <p className="text-xs text-granite-400">{item.category}</p>}
                </div>
                <button
                  onClick={() => removeTravelerDefaultItem(traveler.id, item.id)}
                  aria-label={`Remove ${item.label}`}
                  className="shrink-0 rounded-full p-1 text-granite-300 hover:text-wine-600"
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
