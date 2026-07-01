import Link from "next/link";

// Admin dashboard (Technical Architecture §12). Token-gated by middleware.
export default function AdminDashboard() {
  const tiles = [
    { href: "/admin/calendar", title: "Calendar Management", desc: "Add, edit, and bulk-import GC calendar events for the annual update." },
    { href: "/admin/audit", title: "Audit Review", desc: "Review flagged / suppressed responses with full retrieval context." },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {tiles.map((t) => (
        <Link key={t.href} href={t.href} className="glass rounded-3xl p-5 transition hover:shadow-glass-lg">
          <h2 className="font-display text-lg text-brand-navy">{t.title}</h2>
          <p className="mt-1 text-sm text-brand-slate">{t.desc}</p>
        </Link>
      ))}
    </div>
  );
}
