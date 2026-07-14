"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { StarRating } from "@/components/journal/star-rating";
import { useAppData } from "@/components/providers/app-data-provider";
import { CATEGORY_META } from "@/lib/category-meta";
import type { ItineraryCategory } from "@/lib/types";

const CATEGORY_OPTIONS: { value: ItineraryCategory | ""; label: string }[] = [
  { value: "", label: "General" },
  { value: "food", label: CATEGORY_META.food.label },
  { value: "wine", label: CATEGORY_META.wine.label },
  { value: "hike", label: CATEGORY_META.hike.label },
  { value: "sight", label: CATEGORY_META.sight.label },
  { value: "lodging", label: CATEGORY_META.lodging.label },
  { value: "travel", label: CATEGORY_META.travel.label },
  { value: "optional", label: CATEGORY_META.optional.label },
];

interface AddEntryFormProps {
  tripId: string;
  onClose: () => void;
}

export function AddEntryForm({ tripId, onClose }: AddEntryFormProps) {
  const { data, addJournalEntry } = useAppData();
  const trip = data.trips.find((t) => t.id === tripId);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ItineraryCategory | "">("");
  const [date, setDate] = useState(trip?.startDate ?? "");
  const [rating, setRating] = useState(4);
  const [highlight, setHighlight] = useState("");
  const [notes, setNotes] = useState("");
  const [purchased, setPurchased] = useState(false);
  const [price, setPrice] = useState("");
  const [wouldRepeat, setWouldRepeat] = useState(true);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addJournalEntry({
      id: `journal-${crypto.randomUUID()}`,
      tripId,
      title: title.trim(),
      category: category || undefined,
      date,
      rating,
      highlight: highlight.trim() || "—",
      notes: notes.trim(),
      purchased,
      price: purchased && price ? Number(price) : undefined,
      wouldRepeat,
    });
    onClose();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-granite-800/10 bg-parchment-50 p-4"
    >
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-semibold text-granite-900">New journal entry</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-1 text-granite-400 hover:bg-granite-800/6"
          aria-label="Close"
        >
          <X size={16} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2 text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          What was it?
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Far Niente, Half Dome summit, Ferry Building…"
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ItineraryCategory | "")}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Date
          <input
            type="date"
            value={date}
            min={trip?.startDate}
            max={trip?.endDate}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <div className="col-span-2 text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Rating
          <div className="mt-2">
            <StarRating rating={rating} onChange={setRating} size={20} />
          </div>
        </div>
        <label className="col-span-2 text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Highlight
          <input
            value={highlight}
            onChange={(e) => setHighlight(e.target.value)}
            placeholder="The wine, the dish, the view — whatever stood out"
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <label className="col-span-2 text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Notes
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What made it worth remembering?"
            className="mt-1 w-full resize-none rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-granite-700">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={purchased}
            onChange={(e) => setPurchased(e.target.checked)}
            className="h-4 w-4 accent-wine-600"
          />
          Bought something to remember it by
        </label>
        {purchased && (
          <label className="flex items-center gap-1.5 text-xs text-granite-500">
            Price $
            <input
              type="number"
              min="0"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-20 rounded-lg border border-granite-800/15 bg-parchment-100 px-2 py-1 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
          </label>
        )}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={wouldRepeat}
            onChange={(e) => setWouldRepeat(e.target.checked)}
            className="h-4 w-4 accent-wine-600"
          />
          Would do this again
        </label>
      </div>

      <button
        type="submit"
        className="mt-1 rounded-full bg-wine-600 px-4 py-2.5 text-sm font-semibold text-parchment-50 hover:bg-wine-700"
      >
        Save entry
      </button>
    </form>
  );
}
