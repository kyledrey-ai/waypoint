"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logomark } from "@/components/layout/logomark";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-parchment-200 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-granite-900 text-gold-300">
            <Logomark className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-semibold text-granite-900">Waypoint</h1>
          <p className="mt-1 text-sm text-granite-500">Sign in to your trips</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-2xl border border-granite-800/8 bg-parchment-50 p-5 shadow-[var(--shadow-card)]"
        >
          {error && (
            <p className="rounded-lg bg-wine-500/10 px-3 py-2 text-sm text-wine-700">{error}</p>
          )}
          <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-3 py-2 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
          </label>
          <label className="text-[11px] font-semibold uppercase tracking-wide text-granite-400">
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-granite-800/15 bg-parchment-100 px-3 py-2 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-1 rounded-full bg-wine-600 px-4 py-2.5 text-sm font-semibold text-parchment-50 hover:bg-wine-700 disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-granite-500">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-wine-600 hover:text-wine-700">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
