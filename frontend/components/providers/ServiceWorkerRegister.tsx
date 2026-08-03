"use client";
// Registers the PWA service worker (production only) for offline resilience.
import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    // updateViaCache: "none" — always fetch sw.js fresh so a fixed worker
    // reaches clients immediately after a deploy.
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((registration) => registration.update().catch(() => {}))
      .catch(() => {
        /* registration is best-effort */
      });
  }, []);
  return null;
}
