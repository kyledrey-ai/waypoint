"use client";

import { useMemo, useState } from "react";
import { Backpack, CircleCheck, Circle, Copy, User, Users } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { ProgressBar } from "@/components/ui/progress-bar";
import { cn } from "@/lib/cn";
import { getTripBundle } from "@/lib/selectors";
import type { PackingList } from "@/lib/types";

function listIcon(list: PackingList) {
  if (list.travelerId) return User;
  if (list.label === "Shared") return Users;
  return Backpack;
}

export function PackingScreen({ tripId }: { tripId: string }) {
  const { data, togglePackingItem, addTravelerPackingList, copyPackingList } = useAppData();
  const bundle = useMemo(() => getTripBundle(data, tripId), [data, tripId]);
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [showCopyPicker, setShowCopyPicker] = useState(false);
  const [copySourceTripId, setCopySourceTripId] = useState<string>("");

  const lists = bundle.packingLists;
  const activeListId = activeId && lists.some((l) => l.id === activeId) ? activeId : lists[0]?.id;
  const active = lists.find((l) => l.id === activeListId);
  const activeItems = active ? bundle.packingItems.filter((i) => i.listId === active.id) : [];
  const activeChecked = activeItems.filter((i) => i.checked).length;
  const activePercent = activeItems.length === 0 ? 100 : Math.round((activeChecked / activeItems.length) * 100);

  const missingTravelerLists = bundle.trip
    ? bundle.trip.travelerIds.filter((tid) => !lists.some((l) => l.travelerId === tid))
    : [];

  const otherTrips = data.trips.filter((t) => t.id !== tripId && !t.isTemplate);
  const sourceLists = data.packingLists.filter((l) => l.tripId === copySourceTripId);

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          Bags by the door
        </p>
        <h1 className="font-display text-2xl font-semibold text-granite-900">Packing</h1>
        <p className="mt-1 text-sm text-granite-500">
          One list per traveler, plus any shared or occasion-based lists.
        </p>
      </div>

      {missingTravelerLists.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {missingTravelerLists.map((tid) => {
            const traveler = data.travelers.find((t) => t.id === tid);
            if (!traveler) return null;
            return (
              <button
                key={tid}
                onClick={() => addTravelerPackingList(tripId, tid)}
                className="rounded-full border border-dashed border-wine-600/40 bg-wine-500/8 px-3 py-1.5 text-xs font-semibold text-wine-700"
              >
                + Add packing list for {traveler.name}
              </button>
            );
          })}
        </div>
      )}

      {lists.length === 0 ? (
        <p className="rounded-xl border border-dashed border-granite-800/15 px-3.5 py-3 text-sm text-granite-400">
          No packing lists yet.
        </p>
      ) : (
        <>
          <div className="-mx-4 overflow-x-auto px-4 pb-1">
            <div className="flex gap-2">
              {lists.map((list) => {
                const items = bundle.packingItems.filter((i) => i.listId === list.id);
                const checked = items.filter((i) => i.checked).length;
                const percent = items.length === 0 ? 100 : Math.round((checked / items.length) * 100);
                const Icon = listIcon(list);
                const isActive = list.id === activeListId;
                return (
                  <button
                    key={list.id}
                    onClick={() => setActiveId(list.id)}
                    className={cn(
                      "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors",
                      isActive
                        ? "border-wine-600/40 bg-wine-600 text-parchment-50"
                        : "border-granite-800/8 bg-parchment-50 text-granite-600"
                    )}
                  >
                    <Icon size={15} className={isActive ? "text-gold-200" : "text-granite-400"} />
                    {list.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                        isActive ? "bg-parchment-50/15 text-parchment-50" : "bg-granite-800/8 text-granite-500"
                      )}
                    >
                      {percent}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {active && (
            <div className="rounded-2xl border border-granite-800/8 bg-parchment-50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="font-display text-lg font-semibold text-granite-900">{active.label}</p>
                  <p className="text-sm text-granite-500">{active.description}</p>
                </div>
                <span className="font-display text-xl font-semibold text-granite-900">
                  {activePercent}%
                </span>
              </div>
              <ProgressBar value={activePercent} className="mb-4" />
              {activeItems.length === 0 ? (
                <p className="text-sm text-granite-400">Nothing on this list yet.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-granite-800/6">
                  {activeItems.map((item) => (
                    <li key={item.id}>
                      <button
                        onClick={() => togglePackingItem(item.id)}
                        className="flex w-full items-start gap-3 py-2.5 text-left"
                      >
                        {item.checked ? (
                          <CircleCheck size={19} className="mt-0.5 shrink-0 text-moss-600" />
                        ) : (
                          <Circle size={19} className="mt-0.5 shrink-0 text-granite-300" />
                        )}
                        <span className="min-w-0">
                          <span
                            className={cn(
                              "block text-sm font-medium",
                              item.checked ? "text-granite-400 line-through" : "text-granite-800"
                            )}
                          >
                            {item.label}
                          </span>
                          {item.notes && (
                            <span className="mt-0.5 block text-xs text-granite-400">{item.notes}</span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}

      <div className="rounded-2xl border border-dashed border-granite-800/15 p-4">
        <button
          onClick={() => setShowCopyPicker((v) => !v)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine-600 hover:text-wine-700"
        >
          <Copy size={14} />
          Copy a list from another trip
        </button>

        {showCopyPicker && (
          <div className="mt-3 flex flex-col gap-2.5">
            <select
              value={copySourceTripId}
              onChange={(e) => setCopySourceTripId(e.target.value)}
              className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            >
              <option value="">Choose a trip…</option>
              {otherTrips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
            {copySourceTripId && (
              <div className="flex flex-col gap-2">
                {sourceLists.length === 0 ? (
                  <p className="text-xs text-granite-400">That trip has no packing lists.</p>
                ) : (
                  sourceLists.map((list) => (
                    <button
                      key={list.id}
                      onClick={() => {
                        copyPackingList(list.id, tripId);
                        setShowCopyPicker(false);
                        setCopySourceTripId("");
                      }}
                      className="flex items-center justify-between rounded-lg border border-granite-800/10 bg-parchment-50 px-3 py-2 text-left text-sm font-medium text-granite-700 hover:bg-granite-800/4"
                    >
                      {list.label}
                      <span className="text-xs font-semibold text-wine-600">Copy in</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
