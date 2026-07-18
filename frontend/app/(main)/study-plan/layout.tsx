import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Study Plans",
  description: "Multi-week study tracks through Scripture and the Spirit of Prophecy.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
