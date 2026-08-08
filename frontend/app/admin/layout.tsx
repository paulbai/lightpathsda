// app/admin/layout.tsx — admin shell. Access is enforced by middleware.ts
// (X-Admin-Token). No user accounts, no role columns — just the token gate.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-5xl p-5 sm:p-8">
      <header className="mb-6 flex items-center gap-2">
        <span className="font-display text-xl font-semibold text-brand-navy">
          LightPath <span className="text-brand-amber">Admin</span>
        </span>
      </header>
      {children}
    </div>
  );
}
