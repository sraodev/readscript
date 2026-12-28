"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = () => () => {};

/**
 * Renders its children only in the app, never while the page is built ahead of time:
 * saved scripts and settings exist only in the app.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
  const inApp = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return inApp ? children : null;
}
