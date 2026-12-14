// components/layout/AppShell.tsx — the (main) app frame.
import { DisclaimerBanner } from "@/components/layout/DisclaimerBanner";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-7xl">
      <Sidebar />
      {/* min-w-0 is load-bearing: without it, Safari sizes this flex item to the
          min-content of horizontal scroll strips inside it and the whole page
          lays out wider than the phone screen. */}
      <main
        id="main-content"
        className="min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-7 lg:pb-10 lg:pt-10 lg:px-10"
      >
        {children}
      </main>
      <MobileNav />
      <DisclaimerBanner />
    </div>
  );
}
