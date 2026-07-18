"use client";
// Admin calendar management: list / add / edit / delete events (§12).
import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { adminFetch, adminHref } from "@/lib/admin";
import { CATEGORY_ORDER } from "@/lib/utils/constants";
import type { CalendarEvent } from "@/types/domain";

const EMPTY = {
  event_year: 2026,
  event_date_start: "",
  event_date_end: "",
  title: "",
  category: "prayer",
  is_offering: false,
  offering_destination: "",
};

const inputCls =
  "w-full rounded-xl border border-white/60 bg-white/80 px-3 py-2 text-sm text-brand-navy outline-none focus:ring-2 focus:ring-brand-gold/50";

export default function AdminCalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [form, setForm] = useState<Record<string, unknown>>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      setEvents(await adminFetch("/api/v1/admin/calendar?year=2026"));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);

  function set(k: string, v: unknown) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    setBusy(true);
    try {
      const payload = {
        ...form,
        event_date_end: form.event_date_end || null,
        offering_destination: form.offering_destination || null,
      };
      if (editingId) {
        await adminFetch(`/api/v1/admin/calendar/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch("/api/v1/admin/calendar", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setForm(EMPTY);
      setEditingId(null);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this event?")) return;
    await adminFetch(`/api/v1/admin/calendar/${id}`, { method: "DELETE" });
    await refresh();
  }

  return (
    <div className="space-y-5">
      <a href={adminHref("/admin/dashboard")} className="text-sm text-brand-muted hover:text-brand-navy">
        ← Dashboard
      </a>
      <h1 className="font-display text-xl text-brand-navy">Calendar Management</h1>

      {error && (
        <p className="rounded-xl bg-category-education/10 px-3 py-2 text-sm text-category-education">{error}</p>
      )}

      {/* Editor */}
      <div className="glass grid gap-2 rounded-3xl p-4 sm:grid-cols-2">
        <input className={inputCls} placeholder="Title" value={String(form.title)} onChange={(e) => set("title", e.target.value)} />
        <select className={inputCls} value={String(form.category)} onChange={(e) => set("category", e.target.value)}>
          {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input className={inputCls} type="date" value={String(form.event_date_start)} onChange={(e) => set("event_date_start", e.target.value)} />
        <input className={inputCls} type="date" value={String(form.event_date_end)} onChange={(e) => set("event_date_end", e.target.value)} />
        <label className="flex items-center gap-2 text-sm text-brand-slate">
          <input type="checkbox" checked={Boolean(form.is_offering)} onChange={(e) => set("is_offering", e.target.checked)} />
          Offering
        </label>
        <input className={inputCls} placeholder="Offering destination (optional)" value={String(form.offering_destination)} onChange={(e) => set("offering_destination", e.target.value)} />
        <div className="flex gap-2 sm:col-span-2">
          <button
            onClick={submit}
            disabled={busy || !form.title || !form.event_date_start}
            className="btn-gold rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50"
          >
            {editingId ? "Save changes" : "Add event"}
          </button>
          {editingId && (
            <button onClick={() => { setEditingId(null); setForm(EMPTY); }} className="btn-soft rounded-xl px-4 py-2 text-sm">
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <ul className="space-y-1.5">
        {events.map((e) => (
          <li key={e.id} className="glass flex items-center gap-3 rounded-2xl px-4 py-2.5">
            <span className="w-24 shrink-0 text-xs tabular-nums text-muted">{e.event_date_start}</span>
            <span className="min-w-0 flex-1 truncate text-sm text-brand-navy">{e.title}</span>
            <span className="shrink-0 rounded-full bg-brand-navy/10 px-2 py-0.5 text-[10px] text-brand-navy">{e.category}</span>
            <button
              aria-label="Edit"
              onClick={() => {
                setEditingId(e.id);
                setForm({
                  event_year: e.event_year,
                  event_date_start: e.event_date_start,
                  event_date_end: e.event_date_end ?? "",
                  title: e.title,
                  category: e.category,
                  is_offering: e.is_offering,
                  offering_destination: e.offering_destination ?? "",
                });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-brand-muted hover:text-brand-navy"
            >
              <Icon name="scroll" size={15} />
            </button>
            <button aria-label="Delete" onClick={() => remove(e.id)} className="text-brand-muted hover:text-category-education">
              <Icon name="close" size={15} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
