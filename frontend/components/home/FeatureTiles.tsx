// components/home/FeatureTiles.tsx — the hub. Porcelain tiles to every feature,
// each carrying one colour of the morning palette so the grid reads as a
// stacked set of pastel cards rather than ten identical gold squares.
import Link from "next/link";

import { Icon, type IconName } from "@/components/ui/Icon";

type Tint = "rose" | "peach" | "mint" | "lagoon" | "gold";

interface Tile {
  href?: string;
  icon: IconName;
  label: string;
  desc: string;
  tint: Tint;
  badge?: string; // little gold count chip, like a lantern tag
}

// Literal class strings — Tailwind's JIT only sees classes it can read whole,
// so these must never be built by interpolation. Each pairing is checked to
// clear 3:1 (icon glyph) against the tinted porcelain behind it.
const TINTS: Record<Tint, string> = {
  rose: "bg-[#D7897F]/25 text-[#B05F55]",
  peach: "bg-[#F9B95C]/30 text-[#A9701E]",
  mint: "bg-[#96C7B3]/35 text-[#3F7D64]",
  lagoon: "bg-[#6398A9]/30 text-[#3E6B7A]",
  gold: "bg-brand-gold/25 text-brand-amber",
};

const TILES: Tile[] = [
  { href: "/bible", icon: "bible", label: "The Bible", desc: "KJV & WEB · reads offline", tint: "peach", badge: "66" },
  { href: "/chat", icon: "chat", label: "Ask", desc: "Cited answers from Scripture", tint: "lagoon" },
  { href: "/sabbath-school", icon: "book", label: "Sabbath School", desc: "This week's lesson, prepared", tint: "mint" },
  { href: "/sermon", icon: "scroll", label: "Sermon Builder", desc: "A framework in minutes", tint: "rose" },
  { href: "/onboarding", icon: "path", label: "New Believer Path", desc: "Nine gentle stages", tint: "gold", badge: "9" },
  { href: "/study-plan", icon: "check", label: "Study Plans", desc: "Topics, week by week", tint: "mint", badge: "8" },
  { href: "/library", icon: "library", label: "Library", desc: "Beliefs, EGW, Manual", tint: "lagoon", badge: "28" },
  { href: "/prayer", icon: "prayer", label: "Prayer", desc: "Requests & answers", tint: "rose" },
  { href: "/calendar", icon: "calendar", label: "Calendar", desc: "GC special days 2026", tint: "peach", badge: "56" },
  { href: "/journal", icon: "journal", label: "Journal", desc: "Private reflections", tint: "mint" },
];

function TileInner({ tile }: { tile: Tile }) {
  const disabled = !tile.href;
  return (
    <div
      className={`glass flex h-full flex-col gap-2.5 rounded-3xl p-4 transition ${
        disabled ? "opacity-55" : "active:translate-y-px hover:shadow-glass-lg"
      }`}
    >
      <span
        className={`relative flex h-10 w-10 items-center justify-center rounded-2xl shadow-soft ${
          disabled ? "bg-brand-muted/15 text-brand-muted" : TINTS[tile.tint]
        }`}
      >
        <Icon name={tile.icon} size={20} />
        {tile.badge && (
          <span className="absolute -right-2 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold tabular-nums text-[#43300F] shadow-lamp">
            {tile.badge}
          </span>
        )}
      </span>
      <div>
        <p className="text-[15px] font-semibold leading-tight text-brand-navy">{tile.label}</p>
        <p className="mt-0.5 text-[12px] leading-snug text-muted">{tile.desc}</p>
      </div>
    </div>
  );
}

export function FeatureTiles() {
  return (
    <nav aria-label="Features" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map((tile) =>
        tile.href ? (
          <Link key={tile.label} href={tile.href} className="h-full">
            <TileInner tile={tile} />
          </Link>
        ) : (
          <div key={tile.label} aria-disabled="true" className="h-full">
            <TileInner tile={tile} />
          </div>
        ),
      )}
    </nav>
  );
}
