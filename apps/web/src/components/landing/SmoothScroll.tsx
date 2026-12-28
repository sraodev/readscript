"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Makes the page glide to a stop after the wheel or an anchor link moves it.
 * Lenis turns the glide off by itself when the reader asks for reduced motion, and leaves touch scrolling alone.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);

  return null;
}
