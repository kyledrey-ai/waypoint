"use client";

import { useMemo } from "react";
import { CalendarClock, CircleCheck, HourglassIcon, Sparkles } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { ReservationCard } from "@/components/reservations/reservation-card";
import { getTripBundle } from "@/lib/selectors";
import type { Reservation, ReservationStatus } from "@/lib/types";

const SECTIONS: {
  status: ReservationStatus;
  title: string;
  description: string;
  icon: typeof CircleCheck;
  accent: string;
}[] = [
  {
    status: "booked",
    title: "Booked",
    description: "Locked in — confirmations in hand.",
    icon: CircleCheck,
    accent: "text-moss-600",
  },
  {
    status: "needs-booking",
    title: "Needs Booking",
    description: "Decided, but nothing reserved yet.",
    icon: CalendarClock,
    accent: "text-gold-600",
  },
  {
    status: "waiting-for-window",
    title: "Waiting for Window",
    description: "The reservation window hasn't opened yet.",
    icon: HourglassIcon,
    accent: "text-clay-600",
  },
  {
    status: "optional",
    title: "Optional",
    description: "Nice-to-haves — no pressure either way.",
    icon: Sparkles,
    accent: "text-granite-500",
  },
];

function bySection(reservations: Reservation[], status: ReservationStatus) {
  return reservations.filter((r) => r.status === status).sort((a, b) => a.date.localeCompare(b.date));
}

export function ReservationsScreen({ tripId }: { tripId: string }) {
  const { data } = useAppData();
  const bundle = useMemo(() => getTripBundle(data, tripId), [data, tripId]);

  return (
    <div className="flex flex-col gap-6 pb-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          Table &amp; tasting bookings
        </p>
        <h1 className="font-display text-2xl font-semibold text-granite-900">Reservations</h1>
        <p className="mt-1 text-sm text-granite-500">
          Everything that needs a table, a tasting slot, or a permit.
        </p>
      </div>

      {SECTIONS.map((section) => {
        const items = bySection(bundle.reservations, section.status);
        const Icon = section.icon;
        return (
          <div key={section.status}>
            <div className="mb-2.5 flex items-center gap-2">
              <Icon size={16} className={section.accent} />
              <h2 className="font-display text-base font-semibold text-granite-900">
                {section.title}
              </h2>
              <span className="text-xs font-medium text-granite-400">{items.length}</span>
            </div>
            <p className="mb-2.5 text-xs text-granite-400">{section.description}</p>
            {items.length === 0 ? (
              <p className="rounded-xl border border-dashed border-granite-800/15 px-3.5 py-3 text-sm text-granite-400">
                Nothing here right now.
              </p>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {items.map((reservation) => (
                  <ReservationCard key={reservation.id} reservation={reservation} />
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
