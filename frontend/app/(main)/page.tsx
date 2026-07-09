"use client";
// app/(main)/page.tsx — Home.
//
// First visit  -> WelcomeScreen (name + device_id, PRD §5.0).
// Returning    -> the dawn sanctuary: daily Scripture scene, feature hub,
//                 and upcoming GC events. No account, ever.
import { useEffect, useState } from "react";

import { FeatureTiles } from "@/components/home/FeatureTiles";
import { UpcomingStrip } from "@/components/home/UpcomingStrip";
import { VerseScene } from "@/components/home/VerseScene";
import { useDevice } from "@/components/providers/DeviceProvider";
import WelcomeScreen from "@/components/welcome/WelcomeScreen";
import { isFirstVisit } from "@/lib/device/identity";

export default function HomePage() {
  const { displayName } = useDevice();
  const [firstVisit, setFirstVisit] = useState<boolean | null>(null);

  useEffect(() => {
    setFirstVisit(isFirstVisit());
  }, []);

  if (firstVisit === null) return null; // reading localStorage
  if (firstVisit) return <WelcomeScreen onDone={() => setFirstVisit(false)} />;

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <VerseScene displayName={displayName} />
      <FeatureTiles />
      <UpcomingStrip />
    </div>
  );
}
