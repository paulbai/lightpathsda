// Admin audit review (Technical Architecture §12). Token-gated.
// TODO (Phase 1+): list audit_logs WHERE review_status='pending' with the
// original query, response, flag reason, and retrieved chunks; actions to mark
// resolved / escalate / add a note, calling the /api/v1/admin/audit endpoints.
export default function AdminAuditPage() {
  return (
    <div className="glass rounded-3xl p-6">
      <h1 className="font-display text-xl text-brand-navy">Audit Review</h1>
      <p className="mt-2 text-sm text-brand-slate">
        The pastoral review queue of flagged / suppressed answers lands here
        (Phase 1+). Each entry shows full retrieval context for accountability.
      </p>
    </div>
  );
}
