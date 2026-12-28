"use client";

import { useEffect, useRef } from "react";
import { loudness } from "@/lib/voice";

const FRAME = 1000 / 30;
/** How many frames a sound takes to travel from the front row to the back. */
const TRAVEL = 66;
const ROWS = 54;
const INK = "#e9e7ef";

/** One round dot, drawn once and then copied, which is much faster than drawing thousands of circles. */
function makeDot(): HTMLCanvasElement {
  const dot = document.createElement("canvas");
  dot.width = dot.height = 16;
  const pen = dot.getContext("2d");
  if (pen) {
    pen.fillStyle = INK;
    pen.arc(8, 8, 8, 0, Math.PI * 2);
    pen.fill();
  }
  return dot;
}

/** `heard` is how loud the voice was in each of the last frames, newest first. The newest sound is in the front row. */
function draw(canvas: HTMLCanvasElement, dot: HTMLCanvasElement, heard: number[], frame: number) {
  const pen = canvas.getContext("2d");
  if (!pen) return;
  const ratio = canvas.width / canvas.clientWidth;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, width, height);

  const half = Math.round(Math.min(96, Math.max(30, width / 15)));
  const peak = Math.min(height * 0.2, width * 0.22);
  for (let row = 0; row < ROWS; row++) {
    const near = row / (ROWS - 1);
    const age = Math.round((1 - near) * TRAVEL);
    const level = heard[age] ?? 0;
    const said = frame - age;
    const scale = 0.4 + 0.6 * near;
    const ground = height * (0.6 + 0.4 * near ** 1.3);
    const size = 1 + 1.3 * near;
    const depth = Math.min(1, near * 4);
    for (let column = -half; column <= half; column++) {
      const side = column / half;
      // Every sound has its own outline, loudest in the middle, like a voice print.
      const outline = Math.exp(-((side * 2.3) ** 2)) * (0.62 + 0.38 * Math.cos(side * 15 + Math.sin(said * 0.11) * 3));
      const lift = level * outline;
      const alpha = (0.17 + 1.15 * lift) * (1 - side ** 4) * depth;
      if (alpha < 0.03) continue;
      pen.globalAlpha = Math.min(1, alpha);
      const wide = size * (1 + 0.5 * lift);
      pen.drawImage(dot, width / 2 + side * width * 0.8 * scale - wide / 2, ground - lift * peak * scale - wide / 2, wide, wide);
    }
  }
}

/** A field of dots that a voice moves. Every word raises a ridge that travels to the back, and a pause leaves it flat. */
export function VoiceDots({ line }: { line: string | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heard = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dot = makeDot();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = performance.now();
    let last = 0;
    let visible = true;
    let request = 0;

    const tick = (now: number) => {
      request = 0;
      if (now - last >= FRAME) {
        last = now;
        heard.current = [line ? loudness(line, now - started) : 0, ...heard.current].slice(0, TRAVEL + 1);
        draw(canvas, dot, heard.current, Math.floor(now / FRAME));
      }
      // Once the last sound has faded there is nothing left to move.
      if (visible && (line || heard.current.some((level) => level > 0))) request = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!still && visible && !request) request = requestAnimationFrame(tick);
    };

    const size = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      draw(canvas, dot, still ? [] : heard.current, Math.floor(last / FRAME));
      start();
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    size.observe(canvas);
    view.observe(canvas);
    return () => {
      cancelAnimationFrame(request);
      size.disconnect();
      view.disconnect();
    };
  }, [line]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
