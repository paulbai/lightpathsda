// components/home/FeatureTiles.tsx — the hub. Soft embossed tiles to every feature.
import Link from "next/link";

import { Icon, type IconName } from "@/components/ui/Icon";

interface Tile {
  href?: string;
  icon: IconName;
  label: string;
  desc: string;
  badge?: string; // little gold count chip, like a lantern tag
}

const TILES: Tile[] = [
  { href: "/bible", icon: "bible", label: "The Bible", desc: "KJV & WEB · reads offline", badge: "66" },
  { href: "/chat", icon: "chat", label: "Ask", desc: "Cited answers from Scripture" },
  { href: "/sabbath-school", icon: "book", label: "Sabbath School", desc: "This week's lesson, prepared" },
  { href: "/sermon", icon: "scroll", label: "Sermon Builder", desc: "A framework in minutes" },
  { href: "/onboarding", icon: "path", label: "New Believer Path", desc: "Nine gentle stages", badge: "9" },
  { href: "/study-plan", icon: "check", label: "Study Plans", desc: "Topics, week by week", badge: "8" },
  { href: "/library", icon: "library", label: "Library", desc: "Beliefs, EGW, Manual", badge: "28" },
  { href: "/prayer", icon: "prayer", label: "Prayer", desc: "Requests & answers" },
  { href: "/calendar", icon: "calendar", label: "Calendar", desc: "GC special days 2026", badge: "56" },
  { href: "/journal", icon: "journal", label: "Journal", desc: "Private reflections" },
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
          disabled ? "bg-brand-muted/15 text-brand-muted" : "bg-brand-gold/20 text-brand-gold"
        }`}
      >
        <Icon name={tile.icon} size={20} />
        {tile.badge && (
          <span className="absolute -right-2 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold tabular-nums text-[#17223a] shadow-lamp">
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
