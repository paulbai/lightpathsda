import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sabbath School Assistant",
  description: "A complete, citation-backed lesson package in seconds.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
