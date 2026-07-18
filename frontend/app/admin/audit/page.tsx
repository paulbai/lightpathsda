"use client";
// Admin audit review: the pastoral queue of flagged/suppressed responses (§12).
import { useEffect, useState } from "react";

import { adminFetch, adminHref } from "@/lib/admin";

interface AuditEntry {
  id: string;
  flag_type: string;
  flag_detail?: string | null;
  query_text: string;
  response_text: string;
  created_at: string;
}

export default function AdminAuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  async function refresh() {
    try {
      setEntries(await adminFetch("/api/v1/admin/audit?status=pending"));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoaded(true);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);

  async function resolve(id: string, review_status: "resolved" | "escalated") {
    await adminFetch(`/api/v1/admin/audit/${id}/resolve`, {
      method: "POST",
      body: JSON.stringify({ review_status, review_note: notes[id] || null }),
    });
    await refresh();
  }

  return (
    <div className="space-y-5">
      <a href={adminHref("/admin/dashboard")} className="text-sm text-brand-muted hover:text-brand-navy">
        ← Dashboard
      </a>
      <h1 className="font-display text-xl text-brand-navy">
        Audit Review <span className="text-sm text-muted">({entries.length} pending)</span>
      </h1>

      {error && (
        <p className="rounded-xl bg-category-education/10 px-3 py-2 text-sm text-category-education">{error}</p>
      )}
      {loaded && entries.length === 0 && !error && (
        <p className="glass rounded-2xl px-4 py-8 text-center text-sm text-muted">
          Nothing pending — the guardrails have no unreviewed flags. 🙏
        </p>
      )}

      <ul className="space-y-3">
        {entries.map((entry) => (
          <li key={entry.id} className="glass space-y-2.5 rounded-3xl p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-category-education/10 px-2.5 py-0.5 text-[11px] font-semibold text-category-education">
                {entry.flag_type}
              </span>
              <span className="text-[11px] text-muted">{entry.created_at?.slice(0, 16).replace("T", " ")}</span>
            </div>
            <p className="text-sm text-brand-navy"><strong>Q:</strong> {entry.query_text}</p>
            <p className="text-sm text-brand-slate"><strong>A:</strong> {entry.response_text}</p>
            {entry.flag_detail && <p className="text-xs text-muted">{entry.flag_detail}</p>}
            <div className="flex items-center gap-2 pt-1">
              <input
                value={notes[entry.id] ?? ""}
                onChange={(e) => setNotes((n) => ({ ...n, [entry.id]: e.target.value }))}
                placeholder="Review note (optional)"
                className="min-w-0 flex-1 rounded-xl border border-white/60 bg-white/80 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand-gold/50"
              />
              <button onClick={() => resolve(entry.id, "resolved")} className="btn-gold rounded-xl px-3.5 py-1.5 text-sm font-semibold">
                Resolve
              </button>
              <button onClick={() => resolve(entry.id, "escalated")} className="btn-soft rounded-xl px-3.5 py-1.5 text-sm text-brand-navy">
                Escalate
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
