import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

export function StarRating({
  rating,
  onChange,
  size = 15,
}: {
  rating: number;
  onChange?: (value: number) => void;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <button
          key={value}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(value)}
          className={cn(!onChange && "cursor-default")}
          aria-label={`${value} star${value === 1 ? "" : "s"}`}
        >
          <Star
            size={size}
            className={value <= rating ? "fill-gold-400 text-gold-500" : "text-granite-300"}
          />
        </button>
      ))}
    </div>
  );
}
