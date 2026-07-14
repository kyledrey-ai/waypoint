import { TRIP_TYPES, TRIP_TYPE_META } from "@/lib/trip-type-meta";
import { cn } from "@/lib/cn";
import type { TripType } from "@/lib/types";

interface TripTypePickerProps {
  value: TripType | null;
  onChange: (type: TripType) => void;
}

export function TripTypePicker({ value, onChange }: TripTypePickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {TRIP_TYPES.map((type) => {
        const meta = TRIP_TYPE_META[type];
        const Icon = meta.icon;
        const active = value === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-colors",
              active
                ? "border-wine-600/50 bg-wine-500/8"
                : "border-granite-800/8 bg-parchment-50 hover:bg-granite-800/4"
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-parchment-50",
                meta.gradient
              )}
            >
              <Icon size={16} />
            </span>
            <span>
              <span className="block text-sm font-semibold text-granite-900">{meta.label}</span>
              <span className="mt-0.5 block text-xs leading-snug text-granite-500">
                {meta.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
