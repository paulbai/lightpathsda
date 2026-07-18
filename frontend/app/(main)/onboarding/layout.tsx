import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New Believer Path",
  description: "A gentle nine-stage journey through the Adventist faith.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
