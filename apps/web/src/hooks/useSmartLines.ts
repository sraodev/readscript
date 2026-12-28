"use client";

import { useEffect, useMemo, useState } from "react";
import { isHeading } from "@/lib/teleprompter-utils";

/**
 * Natural speech break points — ranked by priority.
 * Each factory returns a fresh RegExp to avoid shared lastIndex state.
 */
const BREAK_PATTERNS: (() => RegExp)[] = [
  () => /([.!?])\s+/g,                           // sentence end
  () => /([,;:])\s+/g,                            // clause break
  () => /(—|–)\s*/g,                              // em/en dash
  () => /\s{2,}/g,                                // double-space (common in scripts)
  () => /\s+(and|but|or|so|yet|nor)\s/gi,         // coordinating conjunctions
  () => /\s+(because|although|while|when|where|which|that|if|after|before|since|until|unless|however|therefore|moreover|furthermore|meanwhile|instead|otherwise)\s/gi,
];

interface SmartLinesOptions {
  rawLines: string[];
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  marginX: number;
}

/**
 * Resolve a CSS font-family string into one the Canvas 2D API can use.
 * Canvas can't handle var(--custom-prop), so we read the computed style
 * from the document and strip any var() references as fallback.
 */
function resolveFont(fontFamily: string): string {
  if (typeof document === "undefined") return "sans-serif";

  // If no CSS variable, use as-is
  if (!fontFamily.includes("var(")) return fontFamily;

  // Try to resolve from document's computed style
  try {
    const computed = getComputedStyle(document.documentElement);
    const resolved = fontFamily.replace(
      /var\(([^)]+)\)/g,
      (_, varName: string) => {
        const value = computed.getPropertyValue(varName.trim()).trim();
        return value || "";
      }
    );
    // Clean up: remove empty entries, double commas
    const cleaned = resolved
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .join(", ");
    return cleaned || "sans-serif";
  } catch {
    // Fallback: strip var() and use the rest
    return fontFamily.replace(/var\([^)]+\),?\s*/g, "").trim() || "sans-serif";
  }
}

/**
 * Measures text width using an off-screen canvas, then breaks long lines
 * at natural speech pauses so every teleprompter line is readable at a glance.
 *
 * Recalculates on resize, font change, or margin change.
 */
export function useSmartLines({
  rawLines,
  fontSize,
  fontFamily,
  fontWeight,
  marginX,
}: SmartLinesOptions): string[] {
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  // Track window resize with debounce
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setWindowWidth(window.innerWidth), 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Resolve CSS variables in font-family once
  const resolvedFont = useMemo(() => resolveFont(fontFamily), [fontFamily]);

  return useMemo(() => {
    // Available width = viewport minus both margins
    const availableWidth = windowWidth * (1 - (marginX * 2) / 100);
    // Target ~85% of available so lines don't bump the edge
    const maxLineWidth = availableWidth * 0.85;

    // Off-screen canvas for text measurement
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return rawLines;

    const measure = (text: string, isHead: boolean) => {
      const size = isHead ? fontSize * 1.15 : fontSize;
      const weight = isHead ? 700 : fontWeight;
      ctx.font = `${weight} ${size}px ${resolvedFont}`;
      return ctx.measureText(text).width;
    };

    const result: string[] = [];

    for (const line of rawLines) {
      const heading = isHeading(line);

      // Never break headings or already-short lines
      if (heading || measure(line, heading) <= maxLineWidth) {
        result.push(line);
        continue;
      }

      // Split this long line into breath-sized chunks
      const chunks = breakLine(line, (text) => measure(text, false), maxLineWidth);
      result.push(...chunks);
    }

    return result;
  }, [rawLines, fontSize, resolvedFont, fontWeight, marginX, windowWidth]);
}

/**
 * Breaks a single long line into multiple shorter lines
 * at the most natural speech pause point.
 */
export function breakLine(
  line: string,
  measure: (text: string) => number,
  maxWidth: number
): string[] {
  if (measure(line) <= maxWidth) return [line];

  const best = findBestBreak(line, measure, maxWidth);

  if (best === -1) {
    return wordWrap(line, measure, maxWidth);
  }

  const first = line.slice(0, best).trim();
  const rest = line.slice(best).trim();

  if (!rest) return [first];

  // Recursively break the remainder
  return [first, ...breakLine(rest, measure, maxWidth)];
}

/**
 * Scans for the best natural break point.
 * Tries each pattern in priority order.
 *
 * For punctuation: breaks AFTER the punctuation (it stays on the left).
 * For conjunctions: breaks BEFORE the conjunction (it starts the next line).
 */
function findBestBreak(
  line: string,
  measure: (text: string) => number,
  maxWidth: number
): number {
  for (const factory of BREAK_PATTERNS) {
    const pattern = factory();
    let bestPos = -1;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(line)) !== null) {
      // For conjunctions (\s+word\s), break before the conjunction word
      const isConjunction = /^\s+[a-zA-Z]/.test(match[0]);
      const pos = isConjunction
        ? match.index + 1  // break after the space, before the word
        : match.index + match[0].length;

      const leftPart = line.slice(0, pos).trim();

      if (measure(leftPart) <= maxWidth) {
        bestPos = pos;
      } else {
        break;
      }
    }

    // Only use this break if left portion fills at least 30% (avoid tiny stubs)
    if (bestPos > 0) {
      const leftWidth = measure(line.slice(0, bestPos).trim());
      if (leftWidth >= maxWidth * 0.3) {
        return bestPos;
      }
    }
  }

  return -1;
}

/**
 * Fallback: break at word boundaries when no natural pause point works.
 */
function wordWrap(
  line: string,
  measure: (text: string) => number,
  maxWidth: number
): string[] {
  const words = line.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (measure(test) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }

  if (current) lines.push(current);
  return lines;
}
