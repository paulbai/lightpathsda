import { AppShell } from "@/components/layout/AppShell";

// All user-facing pages live under (main). NO auth gate, no (auth) group.
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
