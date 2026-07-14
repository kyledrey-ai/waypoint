import {
  Home,
  CalendarDays,
  ClipboardCheck,
  Backpack,
  Compass,
  NotebookPen,
  MapPin,
  Users,
  Library,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  fullLabel: string;
  icon: LucideIcon;
}

export const GLOBAL_NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Trips", fullLabel: "Trips", icon: Home },
  { href: "/travelers", label: "People", fullLabel: "Travelers", icon: Users },
  { href: "/library", label: "Library", fullLabel: "Library", icon: Library },
];

export function tripNavItems(tripId: string): NavItem[] {
  const base = `/trips/${tripId}`;
  return [
    { href: base, label: "Trip", fullLabel: "Dashboard", icon: Home },
    { href: `${base}/itinerary`, label: "Days", fullLabel: "Itinerary", icon: CalendarDays },
    { href: `${base}/reservations`, label: "Book", fullLabel: "Reservations", icon: ClipboardCheck },
    { href: `${base}/packing`, label: "Pack", fullLabel: "Packing", icon: Backpack },
    { href: `${base}/audible-calls`, label: "Explore", fullLabel: "Explore", icon: Compass },
    { href: `${base}/journal`, label: "Log", fullLabel: "Trip Journal", icon: NotebookPen },
    { href: `${base}/map`, label: "Map", fullLabel: "Map", icon: MapPin },
  ];
}
