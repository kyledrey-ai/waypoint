"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BedDouble,
  CalendarRange,
  Copy,
  Archive,
  ArchiveRestore,
  LayoutTemplate,
  MapPin,
  PlaneTakeoff,
  Settings2,
  Sparkles,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/components/providers/app-data-provider";
import { Card, CardEyebrow } from "@/components/ui/card";
import { CategoryIcon } from "@/components/ui/category-icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusPill } from "@/components/ui/status-pill";
import { DocumentsCard } from "@/components/trips/documents-card";
import { ShareTripPanel } from "@/components/trips/share-trip-panel";
import { TripEditForm } from "@/components/trips/trip-edit-form";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateMedium, formatDateShort } from "@/lib/format";
import { mapsUrl } from "@/lib/maps";
import { getTripBundle } from "@/lib/selectors";
import {
  findNextActivity,
  itineraryProgress,
  overallPlanningPercent,
  packingProgress,
  reservationProgress,
  tripCountdownDays,
  tripHasEnded,
  tripIsUnderway,
} from "@/lib/trip-metrics";

export function TripDashboardScreen({ tripId }: { tripId: string }) {
  const router = useRouter();
  const { data, duplicateTrip, saveAsTemplate, setTripStatus } = useAppData();
  const [isEditing, setIsEditing] = useState(false);

  const trip = data.trips.find((t) => t.id === tripId);
  const bundle = useMemo(() => getTripBundle(data, tripId), [data, tripId]);

  const now = useMemo(() => new Date(), []);

  if (!trip) {
    return (
      <EmptyState
        icon={MapPin}
        title="Trip not found"
        description="This trip may have been removed."
        action={
          <Link href="/" className="text-sm font-semibold text-wine-600 hover:text-wine-700">
            Back to all trips
          </Link>
        }
      />
    );
  }

  const countdown = tripCountdownDays(trip.startDate, now);
  const underway = tripIsUnderway(trip.startDate, trip.endDate, now);
  const ended = tripHasEnded(trip.endDate, now);
  const next = findNextActivity(bundle.days, bundle.items, now);

  const resStat = reservationProgress(bundle.reservations);
  const packStat = packingProgress(bundle.packingItems);
  const itinStat = itineraryProgress(bundle.items);
  const overallPercent = overallPlanningPercent(resStat, packStat);

  const travelerNames = trip.travelerIds
    .map((id) => data.travelers.find((t) => t.id === id)?.name)
    .filter((name): name is string => Boolean(name));

  const outstanding = bundle.reservations
    .filter((r) => r.status === "needs-booking" || r.status === "waiting-for-window")
    .sort((a, b) => a.date.localeCompare(b.date));

  async function handleDuplicate() {
    const newId = await duplicateTrip(tripId);
    if (newId) router.push(`/trips/${newId}`);
  }

  async function handleSaveAsTemplate() {
    await saveAsTemplate(tripId);
  }

  return (
    <div className="flex flex-col gap-5 pb-4">
      {/* Trip actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setIsEditing((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-granite-800/12 bg-parchment-50 px-3 py-1.5 text-xs font-semibold text-granite-600 hover:bg-granite-800/6"
        >
          <Settings2 size={13} />
          Edit trip
        </button>
        <button
          onClick={handleDuplicate}
          className="inline-flex items-center gap-1.5 rounded-full border border-granite-800/12 bg-parchment-50 px-3 py-1.5 text-xs font-semibold text-granite-600 hover:bg-granite-800/6"
        >
          <Copy size={13} />
          Duplicate Trip
        </button>
        <button
          onClick={handleSaveAsTemplate}
          className="inline-flex items-center gap-1.5 rounded-full border border-granite-800/12 bg-parchment-50 px-3 py-1.5 text-xs font-semibold text-granite-600 hover:bg-granite-800/6"
        >
          <LayoutTemplate size={13} />
          Save as Template
        </button>
        <button
          onClick={() => setTripStatus(tripId, trip.status === "archived" ? "planned" : "archived")}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-granite-800/12 bg-parchment-50 px-3 py-1.5 text-xs font-semibold text-granite-600 hover:bg-granite-800/6"
        >
          {trip.status === "archived" ? <ArchiveRestore size={13} /> : <Archive size={13} />}
          {trip.status === "archived" ? "Unarchive" : "Archive"}
        </button>
      </div>

      {isEditing && <TripEditForm trip={trip} onClose={() => setIsEditing(false)} />}

      {/* Hero / countdown */}
      <Card className="overflow-hidden bg-granite-900 p-6 text-parchment-100">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-300">
              {underway ? "On the road" : ended ? "Trip complete" : "Countdown"}
            </p>
            <p className="mt-1 font-display text-5xl font-semibold leading-none">
              {underway ? "🍇" : ended ? "✓" : Math.max(countdown, 0)}
            </p>
            <p className="mt-2 text-sm text-parchment-300">
              {underway
                ? `Somewhere in ${trip.destinations[0] ?? "the middle of it"} right now.`
                : ended
                  ? "Hope it was a good one."
                  : countdown === 1
                    ? "day until this one kicks off"
                    : "days until this one kicks off"}
            </p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-parchment-100/10 text-gold-300">
            <CalendarRange size={22} />
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-parchment-100/12 pt-4 text-sm">
          <span className="flex items-center gap-1.5 text-parchment-200">
            <CalendarRange size={15} className="text-gold-300" />
            {formatDateShort(trip.startDate)} – {formatDateShort(trip.endDate)}
          </span>
          {travelerNames.length > 0 && (
            <span className="flex items-center gap-1.5 text-parchment-200">
              <Users size={15} className="text-gold-300" />
              {travelerNames.join(" & ")}
            </span>
          )}
          {trip.destinations.length > 0 && (
            <span className="flex items-center gap-1.5 text-parchment-200">
              <MapPin size={15} className="text-gold-300" />
              {trip.destinations.join(" · ")}
            </span>
          )}
        </div>
      </Card>

      {/* Next activity */}
      {next && (
        <Card className="p-5">
          <CardEyebrow>Next up</CardEyebrow>
          <div className="mt-2 flex items-start gap-3">
            <CategoryIcon category={next.item.category} title={next.item.title} />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold text-granite-900">{next.item.title}</p>
              <p className="mt-0.5 text-sm text-granite-500">
                {next.day.label} · {formatDateShort(next.day.date)} · {next.item.time}
              </p>
              {next.item.address && (
                <p className="mt-1 truncate text-sm text-granite-400">{next.item.address}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusPill status={next.item.bookingStatus} />
                {mapsUrl(next.item) && (
                  <a
                    href={mapsUrl(next.item)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-wine-600 hover:text-wine-700"
                  >
                    Open in Maps
                    <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Planning progress */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <CardEyebrow>Planning progress</CardEyebrow>
          <span className="font-display text-xl font-semibold text-granite-900">{overallPercent}%</span>
        </div>
        <ProgressBar value={overallPercent} className="mt-3" />

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-granite-800/5 p-3">
            <p className="text-xs font-medium text-granite-500">Reservations</p>
            <p className="mt-1 font-display text-base font-semibold text-granite-900">
              {resStat.done}/{resStat.total} booked
            </p>
            <ProgressBar value={resStat.percent} className="mt-2" barClassName="bg-wine-600" />
          </div>
          <div className="rounded-xl bg-granite-800/5 p-3">
            <p className="text-xs font-medium text-granite-500">Packing</p>
            <p className="mt-1 font-display text-base font-semibold text-granite-900">
              {packStat.done}/{packStat.total} packed
            </p>
            <ProgressBar value={packStat.percent} className="mt-2" barClassName="bg-moss-500" />
          </div>
        </div>
        <p className="mt-3 text-xs text-granite-400">
          {itinStat.done}/{itinStat.total} itinerary stops marked complete so far.
        </p>
      </Card>

      {/* Remaining reservations checklist */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <CardEyebrow>Still to lock in</CardEyebrow>
          <Link
            href={`/trips/${tripId}/reservations`}
            className="text-xs font-semibold text-wine-600 hover:text-wine-700"
          >
            View all
          </Link>
        </div>
        {outstanding.length === 0 ? (
          <p className="mt-3 text-sm text-granite-500">Everything required is booked. Nicely done.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2.5">
            {outstanding.map((res) => (
              <li
                key={res.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-granite-800/8 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-granite-800">{res.venue}</p>
                  <p className="text-xs text-granite-400">
                    {formatDateMedium(res.date)}
                    {res.time ? ` · ${res.time}` : ""}
                  </p>
                </div>
                <StatusPill status={res.status} className="shrink-0" />
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Hotel & flight summary */}
      {(trip.hotels.length > 0 || trip.flights.length > 0) && (
        <Card className="p-5">
          <CardEyebrow>Hotels &amp; flights</CardEyebrow>
          {trip.hotels.length > 0 && (
            <ul className="mt-3 flex flex-col gap-3">
              {trip.hotels.map((hotel) => (
                <li key={hotel.id} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-granite-800/8 text-granite-700">
                    <BedDouble size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-granite-800">{hotel.name}</p>
                    <p className="text-xs text-granite-400">
                      {formatDateMedium(hotel.checkIn)} – {formatDateMedium(hotel.checkOut)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {trip.hotels.length > 0 && trip.flights.length > 0 && (
            <div className="my-4 h-px bg-granite-800/8" />
          )}
          {trip.flights.length > 0 && (
            <ul className="flex flex-col gap-3">
              {trip.flights.map((flight) => (
                <li key={flight.id} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-slate-500/14 text-sky-slate-600">
                    <PlaneTakeoff size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-granite-800">
                        {flight.label} · {flight.airport}
                      </p>
                      <StatusPill
                        status={flight.status === "confirmed" ? "confirmed" : "unbooked"}
                        className="shrink-0"
                      />
                    </div>
                    <p className="text-xs text-granite-400">
                      {formatDateMedium(flight.date)}
                      {flight.approxTime ? ` · ${flight.approxTime}` : ""}
                    </p>
                    {flight.notes && <p className="mt-0.5 text-xs text-granite-400">{flight.notes}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      <ShareTripPanel tripId={tripId} />

      <DocumentsCard tripId={tripId} documents={bundle.documents} />

      {/* Trip rules */}
      {trip.tripRules.length > 0 && (
        <Card className="border-none bg-wine-800 p-6 text-parchment-100">
          <div className="flex items-center gap-2 text-gold-300">
            <Sparkles size={16} />
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">Trip rules</p>
          </div>
          <p className="mt-2 font-hand text-2xl leading-snug text-parchment-50">
            The house rules for this trip.
          </p>
          <ol className="mt-4 flex flex-col gap-3">
            {trip.tripRules.map((rule, index) => (
              <li key={rule} className="flex gap-3 text-sm leading-relaxed text-parchment-200">
                <span className="font-display text-base font-semibold text-gold-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  );
}
