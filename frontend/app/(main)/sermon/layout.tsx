import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sermon Builder",
  description: "A cited sermon framework in minutes — review, edit, enrich.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
