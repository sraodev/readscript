"use client";

import { useEffect, useRef } from "react";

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
  const rafRef = useRef<number | null>(null);
  const speedRef = useRef(scrollSpeed);
  const onLineChangeRef = useRef(onLineChange);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    speedRef.current = scrollSpeed;
    onLineChangeRef.current = onLineChange;
    onFinishedRef.current = onFinished;
  }, [scrollSpeed, onLineChange, onFinished]);

  useEffect(() => {
    if (!isPlaying || isSuspended) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }

    let lastTime = 0;
    let frameCount = 0;

    const tick = (time: number) => {
      if (!lastTime) lastTime = time;
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      const container = containerRef.current;
      if (container) {
        const pxPerSec = speedRef.current * 18;
        const maxScroll = container.scrollHeight - container.clientHeight;
        const newScroll = container.scrollTop + pxPerSec * delta;

        if (newScroll >= maxScroll) {
          container.scrollTop = maxScroll;
          updateLine();
          onFinishedRef.current();
          return;
        }

        container.scrollTop = newScroll;
      }

      frameCount++;
      if (frameCount % 6 === 0) {
        updateLine();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    const updateLine = () => {
      const container = containerRef.current;
      if (!container) return;
      const markerY = container.scrollTop + container.clientHeight * 0.33;
      for (let i = lineRefs.current.length - 1; i >= 0; i--) {
        const el = lineRefs.current[i];
        if (el && el.offsetTop <= markerY) {
          onLineChangeRef.current(i);
          return;
        }
      }
      onLineChangeRef.current(0);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, isSuspended, containerRef, lineRefs]);
}
