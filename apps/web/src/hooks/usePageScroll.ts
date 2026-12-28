"use client";

import { useEffect, useRef } from "react";
import { moveWithPage } from "@/lib/page-scroll";
import { lineAtMarker } from "./useAutoScroll";

interface UsePageScrollOptions {
  /** The tall part of the page. Its first child is what stays pinned. Without it nothing happens. */
  trackRef?: React.RefObject<HTMLElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  lineRefs: React.RefObject<(HTMLDivElement | null)[]>;
  onLineChange: (line: number) => void;
}

/** Moves the script while the page is scrolled past it. The browser still does the scrolling. Returns how far along the track the page is, from 0 to 1. */
export function usePageScroll({ trackRef, containerRef, lineRefs, onLineChange }: UsePageScrollOptions) {
  const progress = useRef(0);

  useEffect(() => {
    const follow = () => {
      const track = trackRef?.current;
      const pinned = track?.firstElementChild as HTMLElement | null | undefined;
      const container = containerRef.current;
      if (!track || !pinned || !container) return;
      const length = track.offsetHeight - pinned.offsetHeight;
      const now = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / length));
      if (now === progress.current) return;
      const end = container.scrollHeight - container.clientHeight;
      container.scrollTop = moveWithPage(container.scrollTop, end, progress.current, now);
      progress.current = now;
      onLineChange(lineAtMarker(container, lineRefs.current));
    };
    window.addEventListener("scroll", follow, { passive: true });
    follow();
    return () => window.removeEventListener("scroll", follow);
  }, [trackRef, containerRef, lineRefs, onLineChange]);

  return progress;
}
