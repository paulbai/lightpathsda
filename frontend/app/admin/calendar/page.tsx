// Admin calendar management (Technical Architecture §12). Token-gated.
// TODO (Phase 1+): table of calendar_events with add/edit/delete + bulk JSON
// import for the annual January update, calling POST /api/v1/admin/calendar
// with the X-Admin-Token header.
export default function AdminCalendarPage() {
  return (
    <div className="glass rounded-3xl p-6">
      <h1 className="font-display text-xl text-brand-navy">Calendar Management</h1>
      <p className="mt-2 text-sm text-brand-slate">
        Event CRUD and bulk import land here (Phase 1+). Annual update workflow:
        edit the 2026 set, then re-seed each January from the official GC source.
      </p>
    </div>
  );
}
