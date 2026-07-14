import type { ItineraryDay, ItineraryItem, PackingItem, Reservation } from "@/lib/types";

export function getItemDateTime(day: ItineraryDay, item: ItineraryItem): Date {
  const [year, month, date] = day.date.split("-").map(Number);
  const d = new Date(year, month - 1, date, 0, 0, 0, 0);
  d.setMinutes(item.sortKey);
  return d;
}

function stripTime(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export interface NextActivity {
  day: ItineraryDay;
  item: ItineraryItem;
  when: Date;
}

export function findNextActivity(
  days: ItineraryDay[],
  items: ItineraryItem[],
  now: Date
): NextActivity | undefined {
  const dayById = new Map(days.map((d) => [d.id, d]));
  const flattened = items
    .map((item) => {
      const day = dayById.get(item.dayId);
      return day ? { day, item, when: getItemDateTime(day, item) } : undefined;
    })
    .filter((entry): entry is NextActivity => Boolean(entry));

  flattened.sort((a, b) => a.when.getTime() - b.when.getTime());
  return (
    flattened.find((entry) => entry.when.getTime() >= now.getTime() && !entry.item.completed) ??
    flattened[0]
  );
}

export function tripCountdownDays(startDate: string, now: Date): number {
  const start = new Date(`${startDate}T00:00:00`);
  const diffMs = start.getTime() - stripTime(now).getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function tripHasEnded(endDate: string, now: Date): boolean {
  const end = new Date(`${endDate}T23:59:59`);
  return now.getTime() > end.getTime();
}

export function tripIsUnderway(startDate: string, endDate: string, now: Date): boolean {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T23:59:59`);
  return now.getTime() >= start.getTime() && now.getTime() <= end.getTime();
}

export interface ProgressStat {
  done: number;
  total: number;
  percent: number;
}

export function reservationProgress(reservations: Reservation[]): ProgressStat {
  const required = reservations.filter((r) => r.status !== "optional");
  const booked = required.filter((r) => r.status === "booked");
  return {
    done: booked.length,
    total: required.length,
    percent: required.length === 0 ? 100 : Math.round((booked.length / required.length) * 100),
  };
}

export function packingProgress(items: PackingItem[]): ProgressStat {
  const checked = items.filter((item) => item.checked).length;
  return {
    done: checked,
    total: items.length,
    percent: items.length === 0 ? 100 : Math.round((checked / items.length) * 100),
  };
}

export function itineraryProgress(items: ItineraryItem[]): ProgressStat {
  const done = items.filter((i) => i.completed).length;
  return {
    done,
    total: items.length,
    percent: items.length === 0 ? 100 : Math.round((done / items.length) * 100),
  };
}

export function overallPlanningPercent(reservation: ProgressStat, packing: ProgressStat): number {
  return Math.round(reservation.percent * 0.65 + packing.percent * 0.35);
}
