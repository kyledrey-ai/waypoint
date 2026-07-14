"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { StaticMapCanvas } from "@/components/map/static-map-canvas";
import { CategoryIcon } from "@/components/ui/category-icon";
import { CATEGORY_META } from "@/lib/category-meta";
import { deriveMapLocations } from "@/lib/map-locations";
import { getTripBundle } from "@/lib/selectors";
import { mapsUrl } from "@/lib/maps";
import { cn } from "@/lib/cn";
import type { MapPinCategory } from "@/lib/types";
import { ArrowUpRight } from "lucide-react";

export function MapScreen({ tripId }: { tripId: string }) {
  const { data } = useAppData();
  const bundle = useMemo(() => getTripBundle(data, tripId), [data, tripId]);
  const allLocations = useMemo(
    () =>
      bundle.trip
        ? deriveMapLocations(bundle.trip, bundle.days, bundle.items, bundle.audibleCalls)
        : [],
    [bundle]
  );

  const categoriesPresent = useMemo(
    () => Array.from(new Set(allLocations.map((l) => l.category))) as MapPinCategory[],
    [allLocations]
  );

  const [activeCategories, setActiveCategories] = useState<Set<MapPinCategory>>(
    () => new Set(categoriesPresent)
  );
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);

  const visibleLocations = allLocations.filter((l) => activeCategories.has(l.category));
  const selected = allLocations.find((l) => l.id === selectedId);

  const routePoints = useMemo(
    () =>
      (bundle.trip?.hotels ?? [])
        .map((h) => h.location)
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [bundle.trip]
  );

  function toggleCategory(category: MapPinCategory) {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  if (!bundle.trip) return null;

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          The whole route
        </p>
        <h1 className="font-display text-2xl font-semibold text-granite-900">Trip Map</h1>
        <p className="mt-1 text-sm text-granite-500">
          Every pin comes from saved coordinates — an illustrative placeholder until a live map
          drops in.
        </p>
      </div>

      <div className="-mx-4 overflow-x-auto px-4">
        <div className="flex gap-2 pb-1">
          {categoriesPresent.map((category) => {
            const meta = CATEGORY_META[category];
            const active = activeCategories.has(category);
            return (
              <button
                key={category}
                onClick={() => toggleCategory(category)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-granite-800/15 bg-parchment-50 text-granite-700"
                    : "border-transparent bg-granite-800/5 text-granite-400 opacity-50"
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      <StaticMapCanvas
        locations={visibleLocations}
        routePoints={routePoints}
        selectedId={selectedId}
        onSelect={(id) => setSelectedId(id === selectedId ? undefined : id)}
      />

      {selected ? (
        <div className="flex items-start gap-3 rounded-2xl border border-granite-800/10 bg-parchment-50 p-4">
          <CategoryIcon category={selected.category} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-semibold text-granite-900">
              {selected.name}
            </p>
            <p className="text-xs text-granite-400">
              {CATEGORY_META[selected.category].label} · {selected.area}
            </p>
            <a
              href={mapsUrl({ location: selected.location })}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-wine-600 hover:text-wine-700"
            >
              Open in Maps
              <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-granite-800/15 px-4 py-3 text-center text-sm text-granite-400">
          Tap a pin to see what it is.
        </p>
      )}
    </div>
  );
}
