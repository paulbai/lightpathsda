import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Bible",
  description: "Read the KJV and World English Bible — works offline once opened.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
