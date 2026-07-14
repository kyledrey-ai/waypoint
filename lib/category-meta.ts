import {
  BedDouble,
  UtensilsCrossed,
  Wine,
  Mountain,
  Car,
  Sparkles,
  Camera,
  Compass,
  NotebookPen,
  Heart,
  type LucideIcon,
} from "lucide-react";
import type { FavoriteCategory, MapPinCategory, ReservationCategory } from "@/lib/types";

export interface CategoryMeta {
  label: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  dot: string;
}

export const CATEGORY_META: Record<MapPinCategory, CategoryMeta> = {
  lodging: {
    label: "Lodging",
    icon: BedDouble,
    iconBg: "bg-granite-800/8",
    iconColor: "text-granite-800",
    dot: "bg-granite-700",
  },
  food: {
    label: "Food",
    icon: UtensilsCrossed,
    iconBg: "bg-gold-400/15",
    iconColor: "text-gold-600",
    dot: "bg-gold-400",
  },
  wine: {
    label: "Wine",
    icon: Wine,
    iconBg: "bg-wine-500/12",
    iconColor: "text-wine-700",
    dot: "bg-wine-500",
  },
  hike: {
    label: "Hike",
    icon: Mountain,
    iconBg: "bg-moss-500/14",
    iconColor: "text-moss-700",
    dot: "bg-moss-500",
  },
  travel: {
    label: "Travel",
    icon: Car,
    iconBg: "bg-sky-slate-500/14",
    iconColor: "text-sky-slate-600",
    dot: "bg-sky-slate-500",
  },
  optional: {
    label: "Optional",
    icon: Sparkles,
    iconBg: "bg-granite-400/12",
    iconColor: "text-granite-500",
    dot: "bg-granite-400",
  },
  sight: {
    label: "Sight",
    icon: Camera,
    iconBg: "bg-clay-500/14",
    iconColor: "text-clay-600",
    dot: "bg-clay-500",
  },
  "audible-call": {
    label: "Audible Call",
    icon: Compass,
    iconBg: "bg-gold-400/15",
    iconColor: "text-gold-600",
    dot: "bg-gold-400",
  },
  journal: {
    label: "Journal",
    icon: NotebookPen,
    iconBg: "bg-wine-500/10",
    iconColor: "text-wine-700",
    dot: "bg-wine-500",
  },
  favorite: {
    label: "Favorite",
    icon: Heart,
    iconBg: "bg-wine-500/12",
    iconColor: "text-wine-600",
    dot: "bg-wine-500",
  },
};

const FLIGHT_WORDS = /\b(land|flight|redeye|fly|airport|fat|sfo)\b/i;

export function isFlightTitle(title: string): boolean {
  return FLIGHT_WORDS.test(title);
}

const RESERVATION_CATEGORY_TO_PIN: Record<ReservationCategory, MapPinCategory> = {
  food: "food",
  wine: "wine",
  lodging: "lodging",
  activity: "sight",
};

export function reservationCategoryToPin(category: ReservationCategory): MapPinCategory {
  return RESERVATION_CATEGORY_TO_PIN[category];
}

const FAVORITE_CATEGORY_TO_PIN: Record<FavoriteCategory, MapPinCategory> = {
  food: "food",
  lodging: "lodging",
  wine: "wine",
  hike: "hike",
  activity: "sight",
  optional: "optional",
};

export function favoriteCategoryToPin(category: FavoriteCategory): MapPinCategory {
  return FAVORITE_CATEGORY_TO_PIN[category];
}

const WINE_WORDS = /wine|tasting|winery|vineyard|cellar/i;
const HIKE_WORDS = /hike|trail|trek/i;
const LODGING_WORDS = /hotel|lodging|resort|inn|camp/i;
const ACTIVITY_WORDS = /sight|photo|view|museum|tour|market|shop/i;

export function guessFavoriteCategory(categoryText: string): FavoriteCategory {
  if (WINE_WORDS.test(categoryText)) return "wine";
  if (HIKE_WORDS.test(categoryText)) return "hike";
  if (LODGING_WORDS.test(categoryText)) return "lodging";
  if (ACTIVITY_WORDS.test(categoryText)) return "activity";
  return "food";
}
