"use client";

import { useMemo } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { CallCard } from "@/components/audible-calls/call-card";
import { EmptyState } from "@/components/ui/empty-state";
import { getTripBundle } from "@/lib/selectors";
import { Compass } from "lucide-react";

export function AudibleCallsScreen({ tripId }: { tripId: string }) {
  const { data } = useAppData();
  const bundle = useMemo(() => getTripBundle(data, tripId), [data, tripId]);
  const areas = Array.from(new Set(bundle.audibleCalls.map((c) => c.area)));

  return (
    <div className="flex flex-col gap-6 pb-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          Leave room for the unplanned
        </p>
        <h1 className="font-display text-2xl font-semibold text-granite-900">Explore</h1>
        <p className="mt-1 text-sm text-granite-500">
          Flexible detours grouped by neighborhood — add one to the itinerary on a whim.
        </p>
      </div>

      {areas.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No audible calls yet"
          description="Spontaneous stop ideas for this trip will show up here once you've added some."
        />
      ) : (
        areas.map((area) => {
          const calls = bundle.audibleCalls.filter((c) => c.area === area);
          return (
            <div key={area}>
              <h2 className="mb-2.5 font-display text-base font-semibold text-granite-900">
                {area}
              </h2>
              <ul className="flex flex-col gap-2.5">
                {calls.map((call) => (
                  <CallCard key={call.id} call={call} days={bundle.days} />
                ))}
              </ul>
            </div>
          );
        })
      )}
    </div>
  );
}
