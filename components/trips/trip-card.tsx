"use client";

import Link from "next/link";
import { Archive, ArchiveRestore, Copy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { TripCoverArt } from "@/components/trips/cover-art";
import { useAppData } from "@/components/providers/app-data-provider";
import { formatDateMedium } from "@/lib/format";
import { getTripBundle } from "@/lib/selectors";
import { overallPlanningPercent, packingProgress, reservationProgress } from "@/lib/trip-metrics";
import type { Trip } from "@/lib/types";

export function TripCard({ trip }: { trip: Trip }) {
  const { data, duplicateTrip, setTripStatus } = useAppData();
  const bundle = getTripBundle(data, trip.id);
  const travelerNames = trip.travelerIds
    .map((id) => data.travelers.find((t) => t.id === id)?.name)
    .filter((name): name is string => Boolean(name));

  const resStat = reservationProgress(bundle.reservations);
  const packStat = packingProgress(bundle.packingItems);
  const percent = overallPlanningPercent(resStat, packStat);

  return (
    <Card className="overflow-hidden p-0">
      <Link href={`/trips/${trip.id}`} className="block">
        <TripCoverArt tripType={trip.tripType} destinations={trip.destinations} />
      </Link>
      <div className="p-4">
        <Link href={`/trips/${trip.id}`} className="block">
          <p className="truncate font-display text-lg font-semibold text-granite-900">{trip.title}</p>
          <p className="mt-0.5 text-sm text-granite-500">
            {formatDateMedium(trip.startDate)} – {formatDateMedium(trip.endDate)}
          </p>
          {travelerNames.length > 0 && (
            <p className="mt-1 text-xs text-granite-400">{travelerNames.join(" & ")}</p>
          )}
        </Link>

        <div className="mt-3 flex items-center gap-2">
          <ProgressBar value={percent} className="flex-1" />
          <span className="text-xs font-semibold text-granite-500">{percent}%</span>
        </div>

        <div className="mt-3 flex items-center gap-4 border-t border-granite-800/8 pt-2.5 text-xs font-semibold">
          <button
            onClick={() => duplicateTrip(trip.id)}
            className="inline-flex items-center gap-1 text-granite-500 hover:text-wine-600"
          >
            <Copy size={13} />
            Duplicate
          </button>
          <button
            onClick={() => setTripStatus(trip.id, trip.status === "archived" ? "planned" : "archived")}
            className="ml-auto inline-flex items-center gap-1 text-granite-500 hover:text-wine-600"
          >
            {trip.status === "archived" ? <ArchiveRestore size={13} /> : <Archive size={13} />}
            {trip.status === "archived" ? "Unarchive" : "Archive"}
          </button>
        </div>
      </div>
    </Card>
  );
}
