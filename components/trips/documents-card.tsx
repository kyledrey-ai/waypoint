"use client";

import { useState } from "react";
import { ArrowUpRight, FileText, Plus, X } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { Card, CardEyebrow } from "@/components/ui/card";
import type { DocumentCategory, TripDocument } from "@/lib/types";

const CATEGORY_LABEL: Record<DocumentCategory, string> = {
  confirmation: "Confirmation",
  reference: "Reference",
  other: "Other",
};

export function DocumentsCard({ tripId, documents }: { tripId: string; documents: TripDocument[] }) {
  const { addDocument } = useAppData();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("reference");

  function submit() {
    if (!title.trim()) return;
    addDocument({
      id: `doc-${crypto.randomUUID()}`,
      tripId,
      title: title.trim(),
      url: url.trim() || undefined,
      category,
    });
    setTitle("");
    setUrl("");
    setCategory("reference");
    setShowForm(false);
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <CardEyebrow>Documents</CardEyebrow>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-wine-600 hover:text-wine-700"
        >
          {showForm ? <X size={13} /> : <Plus size={13} />}
          {showForm ? "Cancel" : "Add"}
        </button>
      </div>

      {showForm && (
        <div className="mt-3 flex flex-col gap-2 rounded-xl border border-granite-800/10 p-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Link (optional)"
            className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as DocumentCategory)}
            className="rounded-lg border border-granite-800/15 bg-parchment-100 px-2.5 py-1.5 text-sm text-granite-900 focus:border-wine-500 focus:outline-none"
          >
            <option value="confirmation">Confirmation</option>
            <option value="reference">Reference</option>
            <option value="other">Other</option>
          </select>
          <button
            onClick={submit}
            className="rounded-full bg-wine-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-wine-700"
          >
            Save document
          </button>
        </div>
      )}

      {documents.length === 0 && !showForm ? (
        <p className="mt-3 text-sm text-granite-500">No documents saved yet.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2.5">
          {documents.map((doc) => (
            <li key={doc.id} className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-granite-800/8 text-granite-700">
                <FileText size={14} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-granite-800">{doc.title}</p>
                <p className="text-xs text-granite-400">
                  {CATEGORY_LABEL[doc.category]}
                  {doc.notes ? ` · ${doc.notes}` : ""}
                </p>
                {doc.url && (
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-wine-600 hover:text-wine-700"
                  >
                    Open
                    <ArrowUpRight size={11} />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
