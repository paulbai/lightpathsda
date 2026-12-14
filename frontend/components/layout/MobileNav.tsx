"use client";
// components/layout/MobileNav.tsx — bottom tab bar (mobile only).
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon } from "@/components/ui/Icon";
import { NAV_ITEMS, isNavActive } from "@/lib/utils/constants";

export function MobileNav() {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((i) => i.mobile);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 lg:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around rounded-[1.55rem] border border-white/10 bg-[#16242A]/95 px-2 py-2 text-[#C5D0CB] shadow-glass-lg backdrop-blur-xl">
        {items.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={`flex min-w-[52px] flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 text-[10px] transition ${
                active ? "text-[#FAF6EE]" : "text-[#AABAB4]"
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                  active ? "bg-[#EAC077]/20 text-[#F0C87E] shadow-lamp" : ""
                }`}
              >
                <Icon name={item.icon} size={20} />
              </span>
              <span className="max-w-[4rem] truncate">{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
