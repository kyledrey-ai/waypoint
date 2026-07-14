"use client";

import { useMemo, useState } from "react";
import { NotebookPen, Plus } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { JournalEntryCard } from "@/components/journal/journal-entry-card";
import { AddEntryForm } from "@/components/journal/add-entry-form";
import { getTripBundle } from "@/lib/selectors";

export function JournalScreen({ tripId }: { tripId: string }) {
  const { data } = useAppData();
  const bundle = useMemo(() => getTripBundle(data, tripId), [data, tripId]);
  const [showForm, setShowForm] = useState(false);
  const entries = [...bundle.journalEntries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
            Keep what&rsquo;s worth keeping
          </p>
          <h1 className="font-display text-2xl font-semibold text-granite-900">Trip Journal</h1>
          <p className="mt-1 text-sm text-granite-500">
            Meals, hikes, drives, detours — anything worth remembering.
          </p>
        </div>
        {!showForm && entries.length > 0 && (
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-wine-600 px-3.5 py-2 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
          >
            <Plus size={14} />
            Add entry
          </button>
        )}
      </div>

      {showForm && <AddEntryForm tripId={tripId} onClose={() => setShowForm(false)} />}

      {entries.length === 0 && !showForm ? (
        <EmptyState
          icon={NotebookPen}
          title="Nothing logged yet"
          description="Your notes on the trip — meals, hikes, views, whatever's worth remembering — will live here."
          action={
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-wine-600 px-4 py-2 text-sm font-semibold text-parchment-50 hover:bg-wine-700"
            >
              <Plus size={14} />
              Add the first entry
            </button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {entries.map((entry) => (
            <JournalEntryCard key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </div>
  );
}
