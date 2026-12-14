"use client";
// components/layout/Sidebar.tsx — desktop navigation rail (hidden on mobile).
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { useDevice } from "@/components/providers/DeviceProvider";
import { NAV_ITEMS, isNavActive } from "@/lib/utils/constants";

const NAV_SECTIONS = [
  { label: "Study", hrefs: ["/", "/bible", "/chat", "/sabbath-school"] },
  { label: "Prepare", hrefs: ["/sermon", "/study-plan", "/onboarding"] },
  { label: "Keep close", hrefs: ["/library", "/prayer", "/calendar", "/journal"] },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { displayName } = useDevice();

  return (
    <aside className="nav-rail sticky top-0 hidden h-dvh w-[19rem] shrink-0 flex-col bg-[#16242A] px-6 py-8 text-[#EEF0E9] lg:flex">
      <Link href="/" className="flex items-center gap-3 px-2" aria-label="LightPath SDA home">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-amber shadow-lamp">
          <Icon name="lamp" size={22} />
        </span>
        <span>
          <span className="block font-display text-xl font-semibold leading-none text-[#FAF6EE]">LightPath</span>
          <span className="mt-1 block text-[10px] font-bold tracking-[0.19em] text-[#EAC077]">SDA · STUDY COMPANION</span>
        </span>
      </Link>

      <div className="mt-9 flex items-center gap-3 rounded-[1.35rem] border border-white/10 bg-white/5 p-4">
        <Avatar name={displayName} size={48} />
        <div className="min-w-0">
          <p className="truncate font-display text-lg leading-tight text-[#FAF6EE]">{displayName}</p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#BFC8C3]">Your private study space</p>
        </div>
      </div>

      <nav aria-label="Primary" className="no-scrollbar mt-8 flex flex-1 flex-col gap-6 overflow-y-auto pr-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.15em] text-[#8FA29D] uppercase">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.hrefs.map((href) => {
                const item = NAV_ITEMS.find((navItem) => navItem.href === href);
                if (!item) return null;
                const active = isNavActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-active={active}
                    className={`nav-item flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] ${
                      active ? "bg-white/10 font-semibold text-[#FAF6EE]" : "text-[#C4D0CB] hover:bg-white/5"
                    }`}
                  >
                    <span className={active ? "text-[#EAC077]" : "text-[#91A7A1]"}>
                      <Icon name={item.icon} size={18} />
                    </span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-4 border-t border-white/10 px-3 pt-4">
        <p className="text-[11px] font-bold tracking-[0.12em] text-[#EAC077] uppercase">No account required</p>
        <p className="mt-1 text-xs leading-relaxed text-[#BFC8C3]">Your reflections and progress stay on this device.</p>
      </div>
    </aside>
  );
}
