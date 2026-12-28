"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useFullscreen() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // Transfer fullscreen from documentElement to our rootRef on mount
  useEffect(() => {
    const transfer = async () => {
      try {
        if (document.fullscreenElement && rootRef.current) {
          await document.exitFullscreen();
          await rootRef.current.requestFullscreen();
        }
      } catch {
        /* not supported */
      }
    };
    transfer();
  }, []);

  const toggle = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await rootRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      /* not supported */
    }
  }, []);

  const exit = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  return { rootRef, isFullscreen, toggle, exit };
}
