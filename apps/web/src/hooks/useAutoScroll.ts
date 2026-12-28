"use client";

import { useEffect } from "react";

/** The line at the reading marker, a third of the way down. */
export function lineAtMarker(container: HTMLElement, lines: (HTMLElement | null)[]): number {
  const markerY = container.scrollTop + container.clientHeight * 0.33;
  return Math.max(0, lines.findLastIndex((line) => line && line.offsetTop <= markerY));
}

interface UseAutoScrollOptions {
  isPlaying: boolean;
  isSuspended: boolean;
  scrollSpeed: number;
  containerRef: React.RefObject<HTMLDivElement | null>;
  lineRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  onLineChange: (line: number) => void;
  onFinished: () => void;
}

export function useAutoScroll({
  isPlaying,
  isSuspended,
  scrollSpeed,
  containerRef,
  lineRefs,
  onLineChange,
  onFinished,
}: UseAutoScrollOptions) {
  useEffect(() => {
    if (!isPlaying || isSuspended) return;

    let lastTime = 0;
    let frameCount = 0;
    let remainder = 0;

    const tick = (time: number) => {
      if (!lastTime) lastTime = time;
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      const container = containerRef.current;
      if (container) {
        const pxPerSec = scrollSpeed * 18;
        const maxScroll = container.scrollHeight - container.clientHeight;
        const newScroll = container.scrollTop + pxPerSec * delta + remainder;

        if (newScroll >= maxScroll) {
          container.scrollTop = maxScroll;
          updateLine();
          onFinished();
          remainder = 0;
        } else {
          container.scrollTop = newScroll;
          // Carry fractional pixels across frames when the browser rounds scrollTop.
          remainder = newScroll - container.scrollTop;
        }
      }

      frameCount++;
      if (frameCount % 6 === 0) {
        updateLine();
      }

      frame = requestAnimationFrame(tick);
    };

    const updateLine = () => {
      if (containerRef.current) onLineChange(lineAtMarker(containerRef.current, lineRefs.current));
    };

    let frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, isSuspended, containerRef, lineRefs, scrollSpeed, onLineChange, onFinished]);
}
