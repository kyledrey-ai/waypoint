"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { DaySection } from "@/components/itinerary/day-section";
import { CategoryIcon } from "@/components/ui/category-icon";
import { CATEGORY_META } from "@/lib/category-meta";
import { formatDateShort } from "@/lib/format";
import { getTripBundle } from "@/lib/selectors";
import type { ItineraryCategory } from "@/lib/types";

const LEGEND: ItineraryCategory[] = ["lodging", "food", "wine", "hike", "travel", "optional"];

export function ItineraryScreen({ tripId }: { tripId: string }) {
  const { data } = useAppData();
  const bundle = useMemo(() => getTripBundle(data, tripId), [data, tripId]);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set([bundle.days[0]?.id]));

  function toggle(dayId: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(dayId)) next.delete(dayId);
      else next.add(dayId);
      return next;
    });
  }

  if (!bundle.trip) return null;

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          {formatDateShort(bundle.trip.startDate)} – {formatDateShort(bundle.trip.endDate)}
        </p>
        <h1 className="font-display text-2xl font-semibold text-granite-900">Daily Itinerary</h1>
        <p className="mt-1 text-sm text-granite-500">
          Tap a day to expand it. Reorder stops, mark them done, or open a spot in Maps.
        </p>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-2 rounded-xl border border-granite-800/8 bg-parchment-50 px-3 py-2.5">
        {LEGEND.map((category) => (
          <span key={category} className="flex items-center gap-1.5 text-xs text-granite-500">
            <CategoryIcon category={category} size="sm" className="h-5 w-5" />
            {CATEGORY_META[category].label}
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {bundle.days.map((day) => (
          <DaySection
            key={day.id}
            day={day}
            items={bundle.items.filter((item) => item.dayId === day.id)}
            expanded={expanded.has(day.id)}
            onToggle={() => toggle(day.id)}
          />
        ))}
      </div>
    </div>
  );
}
