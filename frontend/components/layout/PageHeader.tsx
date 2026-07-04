// components/layout/PageHeader.tsx — one consistent, minimal page header.
export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="no-print">
      <h1 className="font-display text-2xl text-brand-navy">{title}</h1>
      {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
    </header>
  );
}
