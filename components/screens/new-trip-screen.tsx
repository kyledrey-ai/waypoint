"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { Card, CardEyebrow } from "@/components/ui/card";
import { TripTypePicker } from "@/components/trips/trip-type-picker";
import { TripCoverArt } from "@/components/trips/cover-art";
import type { TripStatus, TripType } from "@/lib/types";

export function NewTripScreen() {
  const router = useRouter();
  const { data, createTrip, createTripFromTemplate, addTraveler } = useAppData();

  const [title, setTitle] = useState("");
  const [destinationsText, setDestinationsText] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelerIds, setTravelerIds] = useState<string[]>([]);
  const [newTravelerName, setNewTravelerName] = useState("");
  const [selectedType, setSelectedType] = useState<TripType | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const templates = data.trips.filter((t) => t.isTemplate);

  function toggleTraveler(id: string) {
    setTravelerIds((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  }

  function handleAddTraveler() {
    if (!newTravelerName.trim()) return;
    addTraveler(newTravelerName.trim());
    setNewTravelerName("");
  }

  function isValid() {
    return Boolean(title.trim() && startDate && endDate && (selectedType || selectedTemplateId));
  }

  async function handleSubmit(status: TripStatus) {
    if (!isValid() || isSubmitting) return;
    setIsSubmitting(true);
    const destinations = destinationsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const input = {
      title: title.trim(),
      destinations,
      startDate,
      endDate,
      travelerIds,
      tripType: selectedType ?? ("blank" as const),
      status,
    };

    const newTripId = selectedTemplateId
      ? await createTripFromTemplate(selectedTemplateId, input)
      : await createTrip(input);

    setIsSubmitting(false);
    if (newTripId) router.push(`/trips/${newTripId}`);
  }

  return (
    <div className="flex flex-col gap-5 pb-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          Somewhere new
        </p>
        <h1 className="font-display text-2xl font-semibold text-granite-900">Create a Trip</h1>
        <p className="mt-1 text-sm text-granite-500">
          A few details now save a lot of setup later.
        </p>
      </div>

      <Card className="p-5">
        <CardEyebrow>The basics</CardEyebrow>
        <div className="mt-3 flex flex-col gap-3">
          <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Coastal Oregon Loop"
              className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-2 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
          </label>
          <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
            Destinations
            <input
              value={destinationsText}
              onChange={(e) => setDestinationsText(e.target.value)}
              placeholder="Portland, Cannon Beach, Astoria"
              className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-2 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
            <span className="mt-1 block text-[11px] font-normal normal-case text-granite-400">
              Separate multiple stops with commas.
            </span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
              Start date
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-2 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
              End date
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-2 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
            </label>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <CardEyebrow>Travelers</CardEyebrow>
        <div className="mt-3 flex flex-wrap gap-2">
          {data.travelers.map((traveler) => {
            const active = travelerIds.includes(traveler.id);
            return (
              <button
                key={traveler.id}
                type="button"
                onClick={() => toggleTraveler(traveler.id)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-wine-600/40 bg-wine-600 text-parchment-50"
                    : "border-granite-800/10 bg-parchment-50 text-granite-600"
                }`}
              >
                {traveler.name}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            value={newTravelerName}
            onChange={(e) => setNewTravelerName(e.target.value)}
            placeholder="Add another traveler"
            className="flex-1 rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddTraveler}
            className="inline-flex items-center gap-1 rounded-lg bg-granite-800/8 px-3 py-1.5 text-xs font-semibold text-granite-700 hover:bg-granite-800/12"
          >
            <Plus size={13} />
            Add
          </button>
        </div>
      </Card>

      <Card className="p-5">
        <CardEyebrow>Trip type</CardEyebrow>
        <p className="mt-1 mb-3 text-xs text-granite-400">
          Sets the starting itinerary sections, booking checklist, and packing categories.
        </p>
        <TripTypePicker
          value={selectedType}
          onChange={(type) => {
            setSelectedType(type);
            setSelectedTemplateId(null);
          }}
        />

        {templates.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-granite-400">
              Or start from a saved template
            </p>
            <div className="flex flex-col gap-2">
              {templates.map((template) => {
                const active = selectedTemplateId === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => {
                      setSelectedTemplateId(template.id);
                      setSelectedType(null);
                    }}
                    className={`overflow-hidden rounded-xl border text-left transition-colors ${
                      active ? "border-wine-600/50" : "border-granite-800/8"
                    }`}
                  >
                    <TripCoverArt tripType={template.tripType} destinations={template.destinations} className="h-16" />
                    <span className="block px-3 py-2 text-sm font-semibold text-granite-800">
                      {template.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      <div className="flex gap-3">
        <button
          type="button"
          disabled={!isValid() || isSubmitting}
          onClick={() => handleSubmit("draft")}
          className="flex-1 rounded-full border border-granite-800/15 bg-parchment-50 px-4 py-3 text-sm font-semibold text-granite-700 disabled:opacity-40"
        >
          Save as Draft
        </button>
        <button
          type="button"
          disabled={!isValid() || isSubmitting}
          onClick={() => handleSubmit("planned")}
          className="flex-1 rounded-full bg-wine-600 px-4 py-3 text-sm font-semibold text-parchment-50 hover:bg-wine-700 disabled:opacity-40"
        >
          {isSubmitting ? "Creating…" : "Create Trip"}
        </button>
      </div>
    </div>
  );
}
