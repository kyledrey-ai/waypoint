"use client";

import { useState } from "react";
import { ArrowUpRight, CircleCheck, Heart, MapPin, Pencil, X } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { CategoryIcon } from "@/components/ui/category-icon";
import { reservationCategoryToPin } from "@/lib/category-meta";
import { cn } from "@/lib/cn";
import { formatDateMedium } from "@/lib/format";
import { mapsUrl } from "@/lib/maps";
import type { Reservation, ReservationStatus } from "@/lib/types";

const STATUS_OPTIONS: { value: ReservationStatus; label: string }[] = [
  { value: "booked", label: "Booked" },
  { value: "needs-booking", label: "Needs Booking" },
  { value: "waiting-for-window", label: "Waiting for Window" },
  { value: "optional", label: "Optional" },
];

export function ReservationCard({ reservation }: { reservation: Reservation }) {
  const { data, addFavorite, updateReservation } = useAppData();
  const link = mapsUrl(reservation);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    venue: reservation.venue,
    date: reservation.date,
    time: reservation.time ?? "",
    status: reservation.status,
    confirmationNumber: reservation.confirmationNumber ?? "",
    bookingLink: reservation.bookingLink ?? "",
    address: reservation.address ?? "",
    notes: reservation.notes ?? "",
  });

  const isFavorited = data.favorites.some(
    (f) => f.name === reservation.venue && f.sourceTripId === reservation.tripId
  );

  function handleFavorite() {
    if (isFavorited) return;
    addFavorite({
      name: reservation.venue,
      category: reservation.category,
      address: reservation.address,
      location: reservation.location,
      notes: reservation.notes,
      sourceTripId: reservation.tripId,
    });
  }

  function markBooked() {
    updateReservation(reservation.id, { status: "booked" });
  }

  function startEdit() {
    setDraft({
      venue: reservation.venue,
      date: reservation.date,
      time: reservation.time ?? "",
      status: reservation.status,
      confirmationNumber: reservation.confirmationNumber ?? "",
      bookingLink: reservation.bookingLink ?? "",
      address: reservation.address ?? "",
      notes: reservation.notes ?? "",
    });
    setIsEditing(true);
  }

  function save() {
    updateReservation(reservation.id, {
      venue: draft.venue.trim() || reservation.venue,
      date: draft.date || reservation.date,
      time: draft.time.trim() || undefined,
      status: draft.status,
      confirmationNumber: draft.confirmationNumber.trim() || undefined,
      bookingLink: draft.bookingLink.trim() || undefined,
      address: draft.address.trim() || undefined,
      notes: draft.notes.trim() || undefined,
    });
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <li className="flex flex-col gap-2 rounded-xl border border-granite-800/8 bg-parchment-50 p-3.5">
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Venue
          <input
            value={draft.venue}
            onChange={(e) => setDraft((d) => ({ ...d, venue: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm font-medium text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
            Date
            <input
              type="date"
              value={draft.date}
              onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
          </label>
          <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
            Time
            <input
              value={draft.time}
              onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))}
              placeholder="7:00 PM"
              className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
          </label>
        </div>
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Status
          <select
            value={draft.status}
            onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as ReservationStatus }))}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Confirmation number
          <input
            value={draft.confirmationNumber}
            onChange={(e) => setDraft((d) => ({ ...d, confirmationNumber: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Booking link
          <input
            value={draft.bookingLink}
            onChange={(e) => setDraft((d) => ({ ...d, bookingLink: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Address
          <input
            value={draft.address}
            onChange={(e) => setDraft((d) => ({ ...d, address: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
          Notes
          <textarea
            value={draft.notes}
            onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
            rows={2}
            className="mt-1 w-full resize-none rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
        </label>
        <div className="mt-1 flex justify-end gap-2">
          <button
            onClick={() => setIsEditing(false)}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-granite-500 hover:bg-granite-800/6"
          >
            <X size={13} /> Cancel
          </button>
          <button
            onClick={save}
            className="inline-flex items-center gap-1 rounded-full bg-wine-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
          >
            Save
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex items-start gap-3 rounded-xl border border-granite-800/8 bg-parchment-50 p-3.5">
      <CategoryIcon category={reservationCategoryToPin(reservation.category)} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate font-display text-base font-semibold text-granite-900">
            {reservation.venue}
          </p>
          <button
            onClick={handleFavorite}
            disabled={isFavorited}
            aria-label="Save to favorites"
            className={cn(
              "shrink-0 rounded-full p-1",
              isFavorited ? "text-wine-600" : "text-granite-300 hover:text-wine-500"
            )}
          >
            <Heart size={15} className={isFavorited ? "fill-wine-500" : ""} />
          </button>
        </div>
        <p className="text-sm text-granite-500">
          {formatDateMedium(reservation.date)}
          {reservation.time ? ` · ${reservation.time}` : ""}
        </p>
        {reservation.confirmationNumber && (
          <p className="mt-1 text-xs font-medium text-granite-400">
            Confirmation <span className="text-granite-600">{reservation.confirmationNumber}</span>
          </p>
        )}
        {reservation.address && (
          <p className="mt-1 flex items-center gap-1 text-xs text-granite-400">
            <MapPin size={11} />
            {reservation.address}
          </p>
        )}
        {reservation.notes && (
          <p className="mt-1.5 text-sm italic leading-snug text-granite-500">{reservation.notes}</p>
        )}

        <div className="mt-2.5 flex flex-wrap items-center gap-4 border-t border-granite-800/8 pt-2 text-xs font-semibold">
          {reservation.bookingLink && (
            <a
              href={reservation.bookingLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-wine-600 hover:text-wine-700"
            >
              Booking link
              <ArrowUpRight size={12} />
            </a>
          )}
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-granite-500 hover:text-granite-700"
            >
              Open in Maps
              <ArrowUpRight size={12} />
            </a>
          )}
          <button
            onClick={startEdit}
            className="inline-flex items-center gap-1 text-granite-500 hover:text-granite-700"
          >
            <Pencil size={12} />
            Edit
          </button>
          {reservation.status !== "booked" && (
            <button
              onClick={markBooked}
              className="ml-auto inline-flex items-center gap-1 text-moss-600 hover:text-moss-700"
            >
              <CircleCheck size={13} />
              Mark as booked
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
