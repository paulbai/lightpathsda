import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved",
  description: "Your saved lesson packages and sermon frameworks.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
