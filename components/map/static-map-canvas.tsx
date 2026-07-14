"use client";

import { useMemo } from "react";
import { CATEGORY_META } from "@/lib/category-meta";
import { createProjector } from "@/lib/map-projection";
import type { GeoPoint, MapLocation } from "@/lib/types";

// Placeholder renderer driven entirely by lat/lng data. To move to a live
// map, swap this component for a Mapbox GL wrapper that accepts the same
// `locations` / `routePoints` / `selectedId` / `onSelect` props — nothing
// upstream in MapScreen needs to change.
interface StaticMapCanvasProps {
  locations: MapLocation[];
  routePoints: GeoPoint[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

export function StaticMapCanvas({
  locations,
  routePoints,
  selectedId,
  onSelect,
}: StaticMapCanvasProps) {
  const project = useMemo(
    () => createProjector([...locations.map((l) => l.location), ...routePoints]),
    [locations, routePoints]
  );

  const routeCommand = routePoints
    .map(project)
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.xPercent} ${p.yPercent}`)
    .join(" ");

  return (
    <div className="texture-paper relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-granite-800/10 bg-gradient-to-br from-sky-slate-500/12 via-parchment-200 to-gold-400/14 shadow-[var(--shadow-card-lg)] sm:aspect-[16/10]">
      {/* Decorative compass rose */}
      <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-granite-800/15 bg-parchment-50/70 text-[9px] font-semibold tracking-widest text-granite-500">
        N
      </div>

      {/* Route line */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d={routeCommand}
          fill="none"
          stroke="var(--color-wine-600)"
          strokeWidth="0.4"
          strokeDasharray="1.6 1.4"
          strokeLinecap="round"
          opacity={0.55}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Pins */}
      {locations.map((location) => {
        const { xPercent, yPercent } = project(location.location);
        const meta = CATEGORY_META[location.category];
        const isSelected = location.id === selectedId;
        return (
          <button
            key={location.id}
            onClick={() => onSelect(location.id)}
            style={{ left: `${xPercent}%`, top: `${yPercent}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
            aria-label={location.name}
          >
            <span
              className={`flex items-center justify-center rounded-full border-2 border-parchment-50 shadow-md transition-transform ${meta.dot} ${
                isSelected ? "h-5 w-5 scale-125" : "h-3.5 w-3.5"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
