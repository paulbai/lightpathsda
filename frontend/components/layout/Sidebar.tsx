"use client";
// components/layout/Sidebar.tsx — desktop navigation rail (hidden on mobile).
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { useDevice } from "@/components/providers/DeviceProvider";
import { NAV_ITEMS, isNavActive } from "@/lib/utils/constants";

export function Sidebar() {
  const pathname = usePathname();
  const { displayName } = useDevice();

  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col gap-6 p-5 md:flex">
      <Link href="/" className="flex items-center gap-2 px-2 pt-2">
        <span className="text-brand-amber">
          <Icon name="lamp" size={28} />
        </span>
        <span className="font-display text-xl font-semibold text-brand-navy">
          LightPath <span className="text-brand-amber">SDA</span>
        </span>
      </Link>

      <div className="glass flex items-center gap-3 rounded-3xl p-4">
        <Avatar name={displayName} size={48} />
        <div className="min-w-0">
          <p className="truncate font-display text-lg text-brand-navy">{displayName}</p>
          <p className="text-xs text-muted">No account needed</p>
        </div>
      </div>

      <nav className="no-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] transition ${
                active
                  ? "glass font-semibold text-brand-navy shadow-glass"
                  : "text-brand-slate hover:bg-brand-navy/5"
              }`}
            >
              <span className={active ? "text-brand-amber" : "text-brand-muted"}>
                <Icon name={item.icon} size={20} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <p className="px-3 text-xs leading-relaxed text-muted">
        Your progress is saved on this device.
      </p>
    </aside>
  );
}
