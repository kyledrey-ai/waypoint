"use client";

import { useEffect, useState } from "react";
import { Mail, Plus, Trash2, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardEyebrow } from "@/components/ui/card";
import { cn } from "@/lib/cn";

interface CollaboratorRow {
  id: string;
  invitedEmail: string;
  accepted: boolean;
}

export function ShareTripPanel({ tripId }: { tripId: string }) {
  const [isOwner, setIsOwner] = useState(false);
  const [collaborators, setCollaborators] = useState<CollaboratorRow[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const supabase = createClient();
      const [{ data: userData }, { data: tripRow }, { data: collabRows, error: collabError }] =
        await Promise.all([
          supabase.auth.getUser(),
          supabase.from("trips").select("user_id").eq("id", tripId).single(),
          supabase.from("trip_collaborators").select("id, invited_email, accepted").eq("trip_id", tripId),
        ]);
      if (cancelled) return;
      setIsOwner(Boolean(userData.user && tripRow && userData.user.id === tripRow.user_id));
      if (collabError) setError(collabError.message);
      setCollaborators(
        (collabRows ?? []).map((r) => ({ id: r.id, invitedEmail: r.invited_email, accepted: r.accepted }))
      );
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [tripId]);

  async function handleInvite() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("trip_collaborators")
      .insert({ trip_id: tripId, invited_email: trimmed, invited_by: userData.user?.id })
      .select("id, invited_email, accepted")
      .single();
    if (error || !data) {
      setError(error?.message ?? "Failed to invite");
      return;
    }
    setCollaborators((prev) => [
      ...prev,
      { id: data.id, invitedEmail: data.invited_email, accepted: data.accepted },
    ]);
    setEmail("");
    setError(null);
  }

  async function handleRemove(id: string) {
    setCollaborators((prev) => prev.filter((c) => c.id !== id));
    const supabase = createClient();
    const { error } = await supabase.from("trip_collaborators").delete().eq("id", id);
    if (error) setError(error.message);
  }

  if (loading) return null;

  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <Users size={16} className="text-wine-600" />
        <CardEyebrow>Shared with</CardEyebrow>
      </div>

      {error && (
        <p className="mt-2 rounded-lg bg-wine-500/10 px-3 py-2 text-xs text-wine-700">{error}</p>
      )}

      {collaborators.length === 0 ? (
        <p className="mt-2 text-sm text-granite-500">Just you, for now.</p>
      ) : (
        <ul className="mt-2 flex flex-col divide-y divide-granite-800/6">
          {collaborators.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-2 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <Mail size={13} className="shrink-0 text-granite-400" />
                <span className="truncate text-sm text-granite-800">{c.invitedEmail}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={cn(
                    "text-[10px] font-semibold uppercase tracking-wide",
                    c.accepted ? "text-moss-600" : "text-gold-600"
                  )}
                >
                  {c.accepted ? "Active" : "Pending"}
                </span>
                {isOwner && (
                  <button
                    onClick={() => handleRemove(c.id)}
                    aria-label={`Remove ${c.invitedEmail}`}
                    className="text-granite-300 hover:text-wine-600"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {isOwner && (
        <div className="mt-3 flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Invite by email"
            className="flex-1 rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
          <button
            onClick={handleInvite}
            className="inline-flex items-center gap-1 rounded-lg bg-wine-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
          >
            <Plus size={13} />
            Invite
          </button>
        </div>
      )}
    </Card>
  );
}
