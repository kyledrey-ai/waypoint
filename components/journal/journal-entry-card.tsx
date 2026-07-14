import { BadgeCheck, Heart, NotebookPen } from "lucide-react";
import { StarRating } from "@/components/journal/star-rating";
import { CategoryIcon } from "@/components/ui/category-icon";
import { formatCurrency, formatDateMedium } from "@/lib/format";
import type { JournalEntry } from "@/lib/types";

export function JournalEntryCard({ entry }: { entry: JournalEntry }) {
  return (
    <li className="rounded-2xl border border-granite-800/8 bg-parchment-50 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          {entry.category ? (
            <CategoryIcon category={entry.category} size="sm" />
          ) : (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-granite-800/8 text-granite-500">
              <NotebookPen size={15} />
            </span>
          )}
          <div>
            <p className="font-display text-lg font-semibold text-granite-900">{entry.title}</p>
            <p className="text-xs text-granite-400">{formatDateMedium(entry.date)}</p>
          </div>
        </div>
        <StarRating rating={entry.rating} />
      </div>

      {entry.highlight && entry.highlight !== "—" && (
        <p className="mt-2.5 text-sm font-medium text-wine-700">{entry.highlight}</p>
      )}
      {entry.notes && <p className="mt-1 text-sm leading-relaxed text-granite-500">{entry.notes}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-granite-800/8 pt-3 text-xs">
        {entry.purchased && (
          <span className="inline-flex items-center gap-1 rounded-full bg-wine-500/10 px-2.5 py-1 font-semibold text-wine-700">
            <BadgeCheck size={12} />
            Bought something{entry.price ? ` · ${formatCurrency(entry.price)}` : ""}
          </span>
        )}
        {entry.wouldRepeat && (
          <span className="inline-flex items-center gap-1 rounded-full bg-moss-500/10 px-2.5 py-1 font-semibold text-moss-700">
            <Heart size={12} />
            Would do again
          </span>
        )}
      </div>
    </li>
  );
}
