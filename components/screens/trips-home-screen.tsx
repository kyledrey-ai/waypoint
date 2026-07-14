"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Plus } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { TripCard } from "@/components/trips/trip-card";
import type { Trip } from "@/lib/types";

function bucketTrips(trips: Trip[], now: Date) {
  const real = trips.filter((t) => !t.isTemplate);
  const draft = real.filter((t) => t.status === "draft");
  const archived = real.filter((t) => t.status === "archived");
  const planned = real.filter((t) => t.status === "planned");
  const upcoming = planned.filter((t) => new Date(`${t.endDate}T23:59:59`) >= now);
  const past = planned.filter((t) => new Date(`${t.endDate}T23:59:59`) < now);
  return { draft, upcoming, past, archived };
}

export function TripsHomeScreen() {
  const { data } = useAppData();
  const now = useMemo(() => new Date(), []);
  const { draft, upcoming, past, archived } = useMemo(
    () => bucketTrips(data.trips, now),
    [data.trips, now]
  );

  return (
    <div className="flex flex-col gap-6 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
            Every trip, one place
          </p>
          <h1 className="font-display text-2xl font-semibold text-granite-900">Your Trips</h1>
        </div>
        <Link
          href="/trips/new"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-wine-600 px-3.5 py-2 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
        >
          <Plus size={14} />
          New Trip
        </Link>
      </div>

      <TripSection title="Upcoming" trips={upcoming} emptyText="No upcoming trips yet — plan your next one." />
      <TripSection title="Draft" trips={draft} emptyText="No drafts in progress." />
      <TripSection title="Past" trips={past} emptyText="Completed trips will show up here." />
      {archived.length > 0 && <TripSection title="Archived" trips={archived} emptyText="" />}
    </div>
  );
}

function TripSection({
  title,
  trips,
  emptyText,
}: {
  title: string;
  trips: Trip[];
  emptyText: string;
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center gap-2">
        <h2 className="font-display text-base font-semibold text-granite-900">{title}</h2>
        <span className="text-xs font-medium text-granite-400">{trips.length}</span>
      </div>
      {trips.length === 0 ? (
        <p className="rounded-xl border border-dashed border-granite-800/15 px-3.5 py-3 text-sm text-granite-400">
          {emptyText}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      )}
    </div>
  );
}
