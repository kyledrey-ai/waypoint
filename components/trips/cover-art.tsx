import { TRIP_TYPE_META } from "@/lib/trip-type-meta";
import { cn } from "@/lib/cn";
import type { TripType } from "@/lib/types";

interface TripCoverArtProps {
  tripType: TripType;
  destinations: string[];
  className?: string;
}

export function TripCoverArt({ tripType, destinations, className }: TripCoverArtProps) {
  const meta = TRIP_TYPE_META[tripType];
  const Icon = meta.icon;

  return (
    <div
      className={cn(
        "relative flex h-28 items-end overflow-hidden bg-gradient-to-br p-4 text-parchment-50",
        meta.gradient,
        className
      )}
    >
      <Icon className="absolute -right-2 -top-3 h-24 w-24 opacity-[0.16]" strokeWidth={1.1} />
      <div className="relative min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-parchment-100/80">
          {meta.label}
        </p>
        <p className="truncate font-display text-lg font-semibold leading-tight">
          {destinations.filter(Boolean).join(" · ") || "Somewhere new"}
        </p>
      </div>
    </div>
  );
}
