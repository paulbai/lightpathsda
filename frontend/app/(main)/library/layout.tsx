import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Library",
  description: "The Bible, the 28 Fundamental Beliefs, Ellen G. White, and the Church Manual.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
