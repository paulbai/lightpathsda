import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ask",
  description: "Scripture-grounded answers with citations, from the LightPath corpus.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
