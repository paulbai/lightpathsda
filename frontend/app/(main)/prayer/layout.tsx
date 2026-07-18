import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prayer",
  description: "Your private prayer list, kept only on this device.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
