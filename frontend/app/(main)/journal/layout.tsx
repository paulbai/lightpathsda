import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Journal",
  description: "Private study reflections, kept only on this device.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
