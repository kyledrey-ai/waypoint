"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronLeft, LogOut } from "lucide-react";
import { GLOBAL_NAV_ITEMS, tripNavItems } from "@/components/layout/nav-items";
import { Logomark } from "@/components/layout/logomark";
import { useAppData } from "@/components/providers/app-data-provider";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";
import { formatDateShort } from "@/lib/format";

function useActiveTripId(pathname: string): string | undefined {
  const match = pathname.match(/^\/trips\/([^/]+)/);
  if (!match) return undefined;
  if (match[1] === "new") return undefined;
  return match[1];
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useAppData();
  const tripId = useActiveTripId(pathname);
  const trip = tripId ? data.trips.find((t) => t.id === tripId) : undefined;
  const navItems = trip ? tripNavItems(trip.id) : GLOBAL_NAV_ITEMS;

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 md:gap-8 md:px-8">
      <aside className="hidden shrink-0 md:sticky md:top-0 md:flex md:h-screen md:w-56 md:flex-col md:py-8">
        <div className="flex items-center justify-between">
          <Wordmark />
          <button
            onClick={handleSignOut}
            aria-label="Sign out"
            className="rounded-full p-1.5 text-granite-400 hover:bg-granite-800/6 hover:text-wine-600"
          >
            <LogOut size={16} />
          </button>
        </div>
        {trip && (
          <Link
            href="/"
            className="mb-4 mt-2 inline-flex items-center gap-1 text-xs font-semibold text-granite-500 hover:text-wine-600"
          >
            <ChevronLeft size={14} />
            All Trips
          </Link>
        )}
        <nav className="mt-2 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-wine-600 text-parchment-50 shadow-[var(--shadow-card)]"
                    : "text-granite-600 hover:bg-granite-800/6"
                )}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {item.fullLabel}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-xl border border-dashed border-granite-800/15 px-3 py-3 text-xs leading-relaxed text-granite-500">
          {trip ? (
            <>
              <span className="font-hand text-base text-wine-700">{trip.title}</span>
              <br />
              {formatDateShort(trip.startDate)} – {formatDateShort(trip.endDate)}
            </>
          ) : (
            <>
              <span className="font-hand text-base text-wine-700">Every trip, one place.</span>
              <br />
              Plan, pack, and revisit.
            </>
          )}
        </div>
      </aside>

      <div className="flex min-h-screen w-full flex-1 flex-col md:border-l md:border-granite-800/8 md:pl-8">
        <header className="safe-top sticky top-0 z-30 -mx-4 flex items-center gap-2 border-b border-granite-800/8 bg-parchment-200/92 px-4 pb-3 backdrop-blur-sm md:hidden">
          {trip ? (
            <>
              <Link
                href="/"
                aria-label="Back to all trips"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-granite-500 active:bg-granite-800/8"
              >
                <ChevronLeft size={20} />
              </Link>
              <div className="min-w-0 pt-2.5">
                <p className="truncate font-display text-[1.05rem] font-semibold leading-tight text-granite-900">
                  {trip.title}
                </p>
                <p className="text-[11px] text-granite-400">
                  {formatDateShort(trip.startDate)} – {formatDateShort(trip.endDate)}
                </p>
              </div>
            </>
          ) : (
            <Wordmark compact />
          )}
          <button
            onClick={handleSignOut}
            aria-label="Sign out"
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-granite-400 active:bg-granite-800/8"
          >
            <LogOut size={17} />
          </button>
        </header>

        <main className="flex-1 px-4 pb-28 pt-5 md:px-0 md:pb-16 md:pt-8">{children}</main>

        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-granite-800/10 bg-parchment-100/95 backdrop-blur-sm md:hidden">
          <div className="mx-auto flex max-w-md items-stretch justify-between px-1 pt-1.5">
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 active:bg-granite-800/5"
                  aria-current={active ? "page" : undefined}
                >
                  <Icon
                    size={20}
                    strokeWidth={active ? 2.3 : 1.7}
                    className={active ? "text-wine-600" : "text-granite-400"}
                  />
                  <span
                    className={cn(
                      "text-[10px] font-medium",
                      active ? "text-wine-700" : "text-granite-500"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

function Wordmark({ compact }: { compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2", compact ? "py-2.5" : "pb-2")}>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-granite-900 text-gold-300">
        <Logomark className="h-4 w-4" />
      </span>
      <span className="font-display text-[1.05rem] font-semibold tracking-tight text-granite-900">
        Waypoint
      </span>
    </div>
  );
}
