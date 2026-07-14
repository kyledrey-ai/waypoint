import { Plane } from "lucide-react";
import { CATEGORY_META, isFlightTitle } from "@/lib/category-meta";
import type { MapPinCategory } from "@/lib/types";
import { cn } from "@/lib/cn";

interface CategoryIconProps {
  category: MapPinCategory;
  title?: string;
  size?: "sm" | "md";
  className?: string;
}

export function CategoryIcon({ category, title, size = "md", className }: CategoryIconProps) {
  const meta = CATEGORY_META[category];
  const isFlight = category === "travel" && Boolean(title) && isFlightTitle(title!);
  const box = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const iconSize = size === "sm" ? 15 : 18;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        box,
        meta.iconBg,
        meta.iconColor,
        className
      )}
    >
      {isFlight ? (
        <Plane size={iconSize} strokeWidth={2} />
      ) : (
        <meta.icon size={iconSize} strokeWidth={2} />
      )}
    </span>
  );
}
