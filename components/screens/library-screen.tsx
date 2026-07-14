"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { FavoriteCard } from "@/components/library/favorite-card";
import { PackingLibraryItemRow } from "@/components/library/packing-library-item-row";
import { cn } from "@/lib/cn";
import type { FavoriteCategory } from "@/lib/types";
import { Heart, Library as LibraryIcon } from "lucide-react";

const FAVORITE_CATEGORIES: FavoriteCategory[] = ["food", "lodging", "wine", "hike", "activity", "optional"];

type Tab = "favorites" | "packing";

export function LibraryScreen() {
  const { data, addFavorite, addPackingLibraryItem } = useAppData();
  const [tab, setTab] = useState<Tab>("favorites");

  const [showFavoriteForm, setShowFavoriteForm] = useState(false);
  const [favName, setFavName] = useState("");
  const [favCategory, setFavCategory] = useState<FavoriteCategory>("food");
  const [favAddress, setFavAddress] = useState("");
  const [favNotes, setFavNotes] = useState("");

  const [showItemForm, setShowItemForm] = useState(false);
  const [itemLabel, setItemLabel] = useState("");
  const [itemCategory, setItemCategory] = useState("");

  function submitFavorite() {
    if (!favName.trim()) return;
    addFavorite({
      name: favName.trim(),
      category: favCategory,
      address: favAddress.trim() || undefined,
      notes: favNotes.trim() || undefined,
    });
    setFavName("");
    setFavAddress("");
    setFavNotes("");
    setShowFavoriteForm(false);
  }

  function submitItem() {
    if (!itemLabel.trim()) return;
    addPackingLibraryItem(itemLabel.trim(), itemCategory.trim() || undefined);
    setItemLabel("");
    setItemCategory("");
    setShowItemForm(false);
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          Save it for next time
        </p>
        <h1 className="font-display text-2xl font-semibold text-granite-900">Library</h1>
        <p className="mt-1 text-sm text-granite-500">
          Favorites and packing items you reuse across trips.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab("favorites")}
          className={cn(
            "flex-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            tab === "favorites" ? "bg-wine-600 text-parchment-50" : "bg-granite-800/6 text-granite-600"
          )}
        >
          Favorites
        </button>
        <button
          onClick={() => setTab("packing")}
          className={cn(
            "flex-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            tab === "packing" ? "bg-wine-600 text-parchment-50" : "bg-granite-800/6 text-granite-600"
          )}
        >
          Packing Items
        </button>
      </div>

      {tab === "favorites" ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-granite-400">
              Restaurants, hotels, wineries, hikes, activities, and optional stops.
            </p>
            <button
              onClick={() => setShowFavoriteForm((v) => !v)}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-wine-600 hover:text-wine-700"
            >
              <Plus size={13} />
              Add
            </button>
          </div>

          {showFavoriteForm && (
            <div className="flex flex-col gap-2 rounded-xl border border-granite-800/10 bg-parchment-50 p-3">
              <input
                value={favName}
                onChange={(e) => setFavName(e.target.value)}
                placeholder="Name"
                className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
              <select
                value={favCategory}
                onChange={(e) => setFavCategory(e.target.value as FavoriteCategory)}
                className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              >
                {FAVORITE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c[0].toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
              <input
                value={favAddress}
                onChange={(e) => setFavAddress(e.target.value)}
                placeholder="Address (optional)"
                className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
              <textarea
                value={favNotes}
                onChange={(e) => setFavNotes(e.target.value)}
                placeholder="Why it's worth going back"
                rows={2}
                className="resize-none rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
              <button
                onClick={submitFavorite}
                className="rounded-full bg-wine-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
              >
                Save favorite
              </button>
            </div>
          )}

          {data.favorites.length === 0 && !showFavoriteForm ? (
            <EmptyState
              icon={Heart}
              title="No favorites yet"
              description="Save a spot from any trip's Reservations or Explore tab, or add one directly here."
            />
          ) : (
            <ul className="flex flex-col gap-2.5">
              {data.favorites.map((favorite) => (
                <FavoriteCard key={favorite.id} favorite={favorite} />
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-granite-400">
              Commonly used items — drop any of these into a trip&rsquo;s packing list.
            </p>
            <button
              onClick={() => setShowItemForm((v) => !v)}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-wine-600 hover:text-wine-700"
            >
              <Plus size={13} />
              Add
            </button>
          </div>

          {showItemForm && (
            <div className="flex flex-col gap-2 rounded-xl border border-granite-800/10 bg-parchment-50 p-3">
              <input
                value={itemLabel}
                onChange={(e) => setItemLabel(e.target.value)}
                placeholder="Item"
                className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
              <input
                value={itemCategory}
                onChange={(e) => setItemCategory(e.target.value)}
                placeholder="Category (optional)"
                className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
              />
              <button
                onClick={submitItem}
                className="rounded-full bg-wine-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
              >
                Save item
              </button>
            </div>
          )}

          {data.packingLibraryItems.length === 0 && !showItemForm ? (
            <EmptyState
              icon={LibraryIcon}
              title="Nothing saved yet"
              description="Add items you always pack so they're one tap away on every future trip."
            />
          ) : (
            <ul className="flex flex-col gap-2.5">
              {data.packingLibraryItems.map((item) => (
                <PackingLibraryItemRow key={item.id} item={item} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
