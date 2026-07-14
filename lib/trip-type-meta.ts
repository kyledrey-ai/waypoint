import { Car, FileText, Globe, Mountain, Palmtree, Wine, type LucideIcon } from "lucide-react";
import type { TripType } from "@/lib/types";

export interface TripTypeMeta {
  label: string;
  description: string;
  icon: LucideIcon;
  gradient: string; // tailwind gradient classes for cover art
}

export const TRIP_TYPE_META: Record<TripType, TripTypeMeta> = {
  "road-trip": {
    label: "Road Trip",
    description: "Multi-stop drive with flexible stops along the way.",
    icon: Car,
    gradient: "from-clay-500 to-gold-400",
  },
  "national-parks": {
    label: "National Parks",
    description: "Trailheads, permits, and big views.",
    icon: Mountain,
    gradient: "from-moss-700 to-granite-800",
  },
  "food-wine": {
    label: "Food & Wine",
    description: "Tastings, table reservations, and the bottles worth bringing home.",
    icon: Wine,
    gradient: "from-wine-700 to-wine-900",
  },
  international: {
    label: "International",
    description: "Passports, flights, and a new currency.",
    icon: Globe,
    gradient: "from-sky-slate-600 to-granite-800",
  },
  "weekend-getaway": {
    label: "Weekend Getaway",
    description: "A short, easy escape — minimal planning required.",
    icon: Palmtree,
    gradient: "from-gold-400 to-clay-500",
  },
  blank: {
    label: "Blank",
    description: "Start from a clean page.",
    icon: FileText,
    gradient: "from-granite-500 to-granite-800",
  },
};

export const TRIP_TYPES: TripType[] = [
  "road-trip",
  "national-parks",
  "food-wine",
  "international",
  "weekend-getaway",
  "blank",
];
