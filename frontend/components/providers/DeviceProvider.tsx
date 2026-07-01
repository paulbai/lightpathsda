"use client";
// components/providers/DeviceProvider.tsx
//
// React Context for device identity (Technical Architecture §5.4) — display
// name and device_id available everywhere without prop drilling. Wraps the
// localStorage helpers in lib/device/identity.ts and registers the device with
// the backend on first submit.
import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { registerDevice, updateDisplayName } from "@/lib/api/device";
import {
  getDeviceId,
  getDisplayName,
  initDeviceId,
  setDisplayName as persistDisplayName,
} from "@/lib/device/identity";

interface DeviceContextValue {
  deviceId: string | null;
  displayName: string;
  ready: boolean; // localStorage has been read (avoids SSR/hydration flashes)
  /** First-visit: generate id, store name, register with backend. */
  register: (name: string) => Promise<string>;
  /** Returning user: rename. */
  rename: (name: string) => Promise<void>;
}

const DeviceContext = createContext<DeviceContextValue | null>(null);

export function DeviceProvider({ children }: { children: React.ReactNode }) {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [displayName, setDisplayNameState] = useState<string>("Friend");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDeviceId(getDeviceId());
    setDisplayNameState(getDisplayName());
    setReady(true);
  }, []);

  const register = useCallback(async (name: string) => {
    const id = initDeviceId();
    persistDisplayName(name);
    const finalName = getDisplayName();
    setDeviceId(id);
    setDisplayNameState(finalName);
    // Best-effort: the app still works locally if the backend is unreachable.
    try {
      await registerDevice(id, finalName);
    } catch {
      /* offline-tolerant */
    }
    return id;
  }, []);

  const rename = useCallback(async (name: string) => {
    persistDisplayName(name);
    const finalName = getDisplayName();
    setDisplayNameState(finalName);
    try {
      await updateDisplayName(finalName);
    } catch {
      /* offline-tolerant */
    }
  }, []);

  return (
    <DeviceContext.Provider value={{ deviceId, displayName, ready, register, rename }}>
      {children}
    </DeviceContext.Provider>
  );
}

export function useDevice(): DeviceContextValue {
  const ctx = useContext(DeviceContext);
  if (!ctx) throw new Error("useDevice must be used within DeviceProvider");
  return ctx;
}
