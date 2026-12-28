"use client";

import { useEffect } from "react";

/** Keeps the screen on while `active`. The browser lets it sleep when the page is hidden, so it is asked again on return. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | undefined;
    let ended = false;
    const held = () => lock !== undefined && !lock.released;

    const hold = async () => {
      if (held() || document.visibilityState !== "visible") return;
      // Refused when the battery is low, for example. Reading goes on without it.
      const next = await navigator.wakeLock.request("screen").catch(() => undefined);
      if (ended || held()) void next?.release();
      else lock = next;
    };

    void hold();
    document.addEventListener("visibilitychange", hold);
    return () => {
      ended = true;
      document.removeEventListener("visibilitychange", hold);
      void lock?.release();
    };
  }, [active]);
}
