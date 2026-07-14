import { cn } from "@/lib/cn";
import type { BookingStatus, ReservationStatus } from "@/lib/types";

type Tone = BookingStatus | ReservationStatus;

const TONE_STYLES: Record<Tone, string> = {
  confirmed: "bg-moss-500/12 text-moss-700 border-moss-500/25",
  booked: "bg-moss-500/12 text-moss-700 border-moss-500/25",
  pending: "bg-gold-400/18 text-gold-600 border-gold-400/35",
  "needs-booking": "bg-gold-400/18 text-gold-600 border-gold-400/35",
  "waiting-for-window": "border-dashed border-clay-500/40 text-clay-600 bg-clay-500/8",
  unbooked: "border-dashed border-granite-400/40 text-granite-500 bg-transparent",
  optional: "border-dashed border-granite-400/40 text-granite-500 bg-transparent",
};

const TONE_LABELS: Record<Tone, string> = {
  confirmed: "Confirmed",
  booked: "Booked",
  pending: "Pending",
  "needs-booking": "Needs Booking",
  "waiting-for-window": "Waiting for Window",
  unbooked: "Unbooked",
  optional: "Optional",
};

interface StatusPillProps {
  status: Tone;
  label?: string;
  className?: string;
}

export function StatusPill({ status, label, className }: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide",
        TONE_STYLES[status],
        className
      )}
    >
      {label ?? TONE_LABELS[status]}
    </span>
  );
}
