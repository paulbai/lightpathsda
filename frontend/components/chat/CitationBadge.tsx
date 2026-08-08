// components/chat/CitationBadge.tsx — inline [n] citation marker.
interface CitationBadgeProps {
  marker: number;
  onClick?: () => void;
}

export function CitationBadge({ marker, onClick }: CitationBadgeProps) {
  const cls =
    "mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-gold/20 px-1 align-baseline text-[11px] font-semibold text-brand-amber";
  if (!onClick) return <sup className={cls}>{marker}</sup>;
  return (
    <button type="button" onClick={onClick} className={`${cls} transition hover:bg-brand-gold/35`}>
      {marker}
    </button>
  );
}
