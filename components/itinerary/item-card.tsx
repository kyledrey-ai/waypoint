"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Circle,
  Pencil,
  X,
} from "lucide-react";
import { CategoryIcon } from "@/components/ui/category-icon";
import { StatusPill } from "@/components/ui/status-pill";
import { useAppData } from "@/components/providers/app-data-provider";
import { cn } from "@/lib/cn";
import { mapsUrl } from "@/lib/maps";
import type { ItineraryItem } from "@/lib/types";

interface ItemCardProps {
  item: ItineraryItem;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: "up" | "down") => void;
}

export function ItemCard({ item, isFirst, isLast, onMove }: ItemCardProps) {
  const { toggleItemComplete, updateItem } = useAppData();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    title: item.title,
    time: item.time,
    notes: item.notes ?? "",
    address: item.address ?? "",
  });

  const link = mapsUrl(item);

  function startEdit() {
    setDraft({ title: item.title, time: item.time, notes: item.notes ?? "", address: item.address ?? "" });
    setIsEditing(true);
  }

  function save() {
    updateItem(item.id, {
      title: draft.title.trim() || item.title,
      time: draft.time.trim() || item.time,
      notes: draft.notes.trim() || undefined,
      address: draft.address.trim() || undefined,
    });
    setIsEditing(false);
  }

  return (
    <li className="relative flex gap-3 pb-6 last:pb-0">
      <div className="flex flex-col items-center">
        <CategoryIcon category={item.category} title={item.title} size="sm" />
        {!isLast && <span className="mt-1.5 w-px flex-1 bg-granite-800/12" />}
      </div>

      <div
        className={cn(
          "min-w-0 flex-1 rounded-xl border px-3.5 py-3 transition-colors",
          item.completed
            ? "border-granite-800/6 bg-granite-800/4"
            : "border-granite-800/8 bg-parchment-50",
          item.isOptional && !item.completed && "border-dashed"
        )}
      >
        {isEditing ? (
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
              Activity
              <input
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm font-medium text-granite-900 focus:border-wine-500 focus:outline-none"
              />
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
              Time
              <input
                value={draft.time}
                onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
              Address
              <input
                value={draft.address}
                onChange={(e) => setDraft((d) => ({ ...d, address: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
              Notes
              <textarea
                value={draft.notes}
                onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
                rows={2}
                className="mt-1 w-full resize-none rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
            </label>
            <div className="mt-1 flex justify-end gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-granite-500 hover:bg-granite-800/6"
              >
                <X size={13} /> Cancel
              </button>
              <button
                onClick={save}
                className="inline-flex items-center gap-1 rounded-full bg-wine-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-wine-600">{item.time}</p>
                <p
                  className={cn(
                    "mt-0.5 truncate font-display text-base font-semibold text-granite-900",
                    item.completed && "text-granite-400 line-through"
                  )}
                >
                  {item.title}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-center gap-0.5">
                <button
                  onClick={() => onMove("up")}
                  disabled={isFirst}
                  aria-label="Move earlier"
                  className="rounded-full p-0.5 text-granite-400 hover:bg-granite-800/6 disabled:opacity-20"
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  onClick={() => onMove("down")}
                  disabled={isLast}
                  aria-label="Move later"
                  className="rounded-full p-0.5 text-granite-400 hover:bg-granite-800/6 disabled:opacity-20"
                >
                  <ChevronDown size={16} />
                </button>
              </div>
            </div>

            {item.address && <p className="mt-1 text-sm text-granite-500">{item.address}</p>}
            {item.notes && <p className="mt-1 text-sm italic text-granite-400">{item.notes}</p>}

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <StatusPill status={item.bookingStatus} />
              {item.isOptional && <StatusPill status="optional" />}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-granite-800/8 pt-2.5 text-xs font-semibold">
              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-wine-600 hover:text-wine-700"
                >
                  <ArrowUpRight size={13} />
                  Open in Maps
                </a>
              )}
              <button
                onClick={startEdit}
                className="inline-flex items-center gap-1 text-granite-500 hover:text-granite-700"
              >
                <Pencil size={13} />
                Edit
              </button>
              <button
                onClick={() => toggleItemComplete(item.id)}
                className={cn(
                  "ml-auto inline-flex items-center gap-1",
                  item.completed ? "text-moss-600" : "text-granite-500 hover:text-moss-600"
                )}
              >
                {item.completed ? <CircleCheck size={15} /> : <Circle size={15} />}
                {item.completed ? "Completed" : "Mark complete"}
              </button>
            </div>
          </>
        )}
      </div>
    </li>
  );
}
