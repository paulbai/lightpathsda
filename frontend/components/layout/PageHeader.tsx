// components/layout/PageHeader.tsx — the shared editorial chapter heading.
export function PageHeader({ title, subtitle, eyebrow }: { title: string; subtitle?: string; eyebrow?: string }) {
  return (
    <header className="folio-rule no-print max-w-2xl">
      <p className="page-kicker">{eyebrow ?? "LightPath SDA"}</p>
      <h1 className="page-title mt-3 font-display text-brand-navy">{title}</h1>
      {subtitle && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{subtitle}</p>}
    </header>
  );
}
