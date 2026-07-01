"use client";
// app/(main)/page.tsx — first-visit detection (Technical Architecture §5.1).
// First visit  -> WelcomeScreen. Returning user -> straight to /chat.
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import WelcomeScreen from "@/components/welcome/WelcomeScreen";
import { isFirstVisit } from "@/lib/device/identity";

export default function RootPage() {
  const router = useRouter();
  const [firstVisit, setFirstVisit] = useState<boolean | null>(null);

  useEffect(() => {
    if (isFirstVisit()) {
      setFirstVisit(true);
    } else {
      router.replace("/chat");
    }
  }, [router]);

  if (firstVisit) return <WelcomeScreen />;
  return null; // returning user is being redirected
}
