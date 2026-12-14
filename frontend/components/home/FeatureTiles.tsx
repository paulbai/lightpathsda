// components/home/FeatureTiles.tsx — the home desk's deliberately grouped paths.
//
// The old 10-card grid made a Bible, a private prayer, and a calendar event look
// equally urgent. These groups give the hub a real reading order: study first,
// prepare what you will share, then keep the parts of your life that matter.
import Link from "next/link";

import { Icon, type IconName } from "@/components/ui/Icon";

type Accent = "peach" | "lagoon" | "mint" | "rose" | "gold";

interface PathTile {
  href: string;
  icon: IconName;
  label: string;
  desc: string;
  accent: Accent;
  detail?: string;
  badge?: string;
  featured?: boolean;
}

interface PathGroup {
  label: string;
  prompt: string;
  tiles: PathTile[];
}

const ACCENTS: Record<Accent, { surface: string; icon: string; line: string }> = {
  peach: { surface: "bg-[#D3A15D]/[0.13]", icon: "text-[#754817]", line: "bg-[#B87831]" },
  lagoon: { surface: "bg-[#4A7787]/[0.12]", icon: "text-[#234D5C]", line: "bg-[#3B6B7B]" },
  mint: { surface: "bg-[#769881]/[0.14]", icon: "text-[#375D45]", line: "bg-[#5C7D68]" },
  rose: { surface: "bg-[#B56558]/[0.11]", icon: "text-[#7B3F36]", line: "bg-[#A95749]" },
  gold: { surface: "bg-brand-gold/[0.18]", icon: "text-brand-amber", line: "bg-brand-gold" },
};

const GROUPS: PathGroup[] = [
  {
    label: "Open the Word",
    prompt: "Read, ask, and prepare for this week.",
    tiles: [
      { href: "/bible", icon: "bible", label: "The Bible", desc: "KJV & WEB, ready offline", accent: "peach", detail: "66 books", badge: "66", featured: true },
      { href: "/chat", icon: "chat", label: "Ask", desc: "Evidence-led answers", accent: "lagoon" },
      { href: "/sabbath-school", icon: "book", label: "Sabbath School", desc: "Prepare this week’s lesson", accent: "mint" },
    ],
  },
  {
    label: "Carry it forward",
    prompt: "Turn understanding into a plan and a message.",
    tiles: [
      { href: "/sermon", icon: "scroll", label: "Sermon Builder", desc: "Shape a grounded framework", accent: "rose" },
      { href: "/study-plan", icon: "check", label: "Study Plans", desc: "Build a steady rhythm", accent: "mint", badge: "8" },
      { href: "/onboarding", icon: "path", label: "New Believer Path", desc: "Nine gentle foundations", accent: "gold", badge: "9" },
    ],
  },
  {
    label: "Keep close",
    prompt: "The library, your prayers, and your local rhythm.",
    tiles: [
      { href: "/library", icon: "library", label: "Library", desc: "Beliefs, EGW, and more", accent: "lagoon", badge: "28" },
      { href: "/prayer", icon: "prayer", label: "Prayer", desc: "Hold requests with care", accent: "rose" },
      { href: "/calendar", icon: "calendar", label: "Calendar", desc: "Church days and offerings", accent: "peach", badge: "56" },
      { href: "/journal", icon: "journal", label: "Journal", desc: "Private reflections", accent: "mint" },
    ],
  },
];

function PathCard({ tile }: { tile: PathTile }) {
  const accent = ACCENTS[tile.accent];
  return (
    <Link
      href={tile.href}
      className={`group relative min-h-[132px] overflow-hidden rounded-[1.35rem] border border-[rgba(187,163,127,0.28)] p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-glass-lg active:translate-y-px ${
        tile.featured ? "col-span-2 sm:col-span-1 sm:row-span-2 sm:min-h-[250px]" : ""
      } ${accent.surface}`}
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${accent.line}`} aria-hidden="true" />
      <div className={`flex ${tile.featured ? "flex-col" : "items-start justify-between gap-3"}`}>
        <span className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/60 ${accent.icon} shadow-soft`}>
          <Icon name={tile.icon} size={20} />
          {tile.badge && (
            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold tabular-nums text-[#19272D] shadow-lamp">
              {tile.badge}
            </span>
          )}
        </span>
        {tile.featured && <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand-amber">Daily reading</span>}
        {!tile.featured && <Icon name="chevron-right" size={17} className="text-brand-muted transition-transform group-hover:translate-x-0.5" />}
      </div>
      <div className={tile.featured ? "mt-10" : "mt-5"}>
        <p className={`font-display text-brand-navy ${tile.featured ? "text-2xl" : "text-[17px]"}`}>{tile.label}</p>
        <p className={`mt-1 leading-snug text-brand-slate ${tile.featured ? "max-w-[14rem] text-sm" : "text-[12.5px]"}`}>{tile.desc}</p>
        {tile.detail && <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-amber">{tile.detail}</p>}
      </div>
    </Link>
  );
}

export function FeatureTiles() {
  return (
    <nav aria-label="Study paths" className="space-y-9">
      {GROUPS.map((group) => (
        <section key={group.label} aria-labelledby={`path-${group.label}`}>
          <div className="feature-section-label mb-3">
            <div>
              <h2 id={`path-${group.label}`} className="font-sans text-[11px] font-bold tracking-[0.14em] text-brand-amber uppercase">{group.label}</h2>
              <p className="mt-1 normal-case tracking-normal text-muted">{group.prompt}</p>
            </div>
            <span aria-hidden="true" className="h-px w-12 bg-brand-navy/15" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {group.tiles.map((tile) => <PathCard key={tile.href} tile={tile} />)}
          </div>
        </section>
      ))}
    </nav>
  );
}
