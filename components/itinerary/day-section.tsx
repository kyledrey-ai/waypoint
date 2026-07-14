"use client";

import { ChevronDown } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { ItemCard } from "@/components/itinerary/item-card";
import { cn } from "@/lib/cn";
import { formatDateLong } from "@/lib/format";
import type { ItineraryDay, ItineraryItem } from "@/lib/types";

interface DaySectionProps {
  day: ItineraryDay;
  items: ItineraryItem[];
  expanded: boolean;
  onToggle: () => void;
}

export function DaySection({ day, items, expanded, onToggle }: DaySectionProps) {
  const { reorderItems } = useAppData();
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const completedCount = sorted.filter((i) => i.completed).length;

  function move(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= sorted.length) return;
    const ids = sorted.map((i) => i.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorderItems(ids);
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-granite-800/8 bg-parchment-50 shadow-[var(--shadow-card)]">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
        aria-expanded={expanded}
      >
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <p className="font-display text-lg font-semibold text-granite-900">{day.label}</p>
            <p className="text-xs font-medium text-granite-400">{formatDateLong(day.date)}</p>
          </div>
          <p className="mt-0.5 text-sm text-wine-600">{day.location}</p>
          {!expanded && day.summary && (
            <p className="mt-1 truncate text-sm text-granite-400">{day.summary}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-xs font-medium text-granite-400">
            {completedCount}/{sorted.length}
          </span>
          <ChevronDown
            size={18}
            className={cn("text-granite-400 transition-transform", expanded && "rotate-180")}
          />
        </div>
      </button>

      {expanded && (
        <div className="border-t border-granite-800/8 px-4 pb-4 pt-4">
          {day.summary && <p className="mb-4 text-sm leading-relaxed text-granite-500">{day.summary}</p>}
          {sorted.length === 0 ? (
            <p className="rounded-xl border border-dashed border-granite-800/15 px-3.5 py-3 text-sm text-granite-400">
              Nothing planned yet.
            </p>
          ) : (
            <ol className="flex flex-col">
              {sorted.map((item, index) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  isFirst={index === 0}
                  isLast={index === sorted.length - 1}
                  onMove={(direction) => move(index, direction)}
                />
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}
