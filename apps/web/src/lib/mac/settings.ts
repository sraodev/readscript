"use client";

import { useSyncExternalStore } from "react";
import type { MacSettings } from "./bridge";

let current: MacSettings | null = null;
let stopListening: (() => void) | null = null;
const listeners = new Set<() => void>();

function publish(next: MacSettings) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) stopListening = window.readscript.settings.subscribe(publish);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopListening?.();
  };
}

function snapshot(): MacSettings {
  return (current ??= window.readscript.settings.get());
}

/** The app's settings, kept in step across its windows. Only for screens running in the app. */
export function useSettings(): MacSettings {
  return useSyncExternalStore(subscribe, snapshot);
}

export function setSettings(patch: Partial<MacSettings>) {
  // Show the change at once; the app saves it and tells the other windows.
  publish({ ...snapshot(), ...patch });
  window.readscript.settings.set(patch);
}
