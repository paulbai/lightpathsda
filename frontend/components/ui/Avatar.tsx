// components/ui/Avatar.tsx — initial-based avatar (no external image dependency).
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "✦";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="inline-flex items-center justify-center rounded-full bg-gradient-to-br from-brand-gold to-[#a8862f] font-display font-semibold text-brand-navy shadow-glass ring-2 ring-white/20"
    >
      {initials(name)}
    </span>
  );
}
