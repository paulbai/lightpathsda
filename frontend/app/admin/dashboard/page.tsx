"use client";
// Admin dashboard (Technical Architecture §12). Token-gated by middleware;
// links re-carry the token for client navigations.
import { adminHref } from "@/lib/admin";

export default function AdminDashboard() {
  const tiles = [
    { href: "/admin/calendar", title: "Calendar Management", desc: "Add, edit, and delete GC calendar events — the annual January update lives here." },
    { href: "/admin/audit", title: "Audit Review", desc: "Pastoral review queue: flagged / suppressed responses with full context." },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {tiles.map((t) => (
        <a key={t.href} href={adminHref(t.href)} className="glass rounded-3xl p-5 transition hover:shadow-glass-lg">
          <h2 className="font-display text-lg text-brand-navy">{t.title}</h2>
          <p className="mt-1 text-sm text-brand-slate">{t.desc}</p>
        </a>
      ))}
    </div>
  );
}
