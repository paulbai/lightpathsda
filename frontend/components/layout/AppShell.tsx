// components/layout/AppShell.tsx — the (main) app frame.
import { DisclaimerBanner } from "@/components/layout/DisclaimerBanner";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl">
      <Sidebar />
      <main className="flex-1 px-4 pb-28 pt-5 sm:px-6 md:pb-8 md:pt-8">{children}</main>
      <MobileNav />
      <DisclaimerBanner />
    </div>
  );
}
