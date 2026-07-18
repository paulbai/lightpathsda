import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Calendar of Events",
  description: "Official General Conference special days and offerings.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
