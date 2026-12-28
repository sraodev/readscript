"use client";

import { forwardRef } from "react";
import type { ReactNode } from "react";
import { isHeading, displayLine } from "@/lib/teleprompter-utils";
import type { TextAlign } from "@/store";

interface TeleprompterLineProps {
  line: string;
  index: number;
  currentLine: number;
  lineHeight: number;
  fontWeight: number;
  fontFamily: string;
  textColor: string;
  highlightColor: string;
  textAlign: TextAlign;
  /** On the website: no glow, and lighter headings. */
  plain: boolean;
  /** Draws the words. Gets how many lines away this one is: 0 is being read, below 0 has been. */
  render?: (line: string, ahead: number) => ReactNode;
  onJump: (i: number) => void;
}

/**
 * Calculates directional opacity based on distance from active line.
 * Past lines dim less than upcoming lines for natural reading flow.
 */
function getLineOpacity(distance: number, isPast: boolean, isActive: boolean): number {
  if (isActive) return 1;
  if (distance === 1) return isPast ? 0.55 : 0.5;
  if (distance === 2) return isPast ? 0.38 : 0.28;
  if (distance <= 4) return isPast ? 0.2 : 0.12;
  return isPast ? 0.12 : 0.07;
}

/**
 * Single teleprompter line with active-line glow, directional opacity,
 * and scale effects. Extracted for readability and single responsibility.
 */
const TeleprompterLine = forwardRef<HTMLDivElement, TeleprompterLineProps>(
  (
    {
      line,
      index,
      currentLine,
      lineHeight,
      fontWeight,
      fontFamily,
      textColor,
      highlightColor,
      textAlign,
      plain,
      render,
      onJump,
    },
    ref
  ) => {
    const isActive = index === currentLine;
    const distance = Math.abs(index - currentLine);
    const isPast = index < currentLine;
    const heading = isHeading(line);
    const opacity = getLineOpacity(distance, isPast, isActive);

    return (
      <div
        ref={ref}
        className={`relative cursor-pointer transition-[opacity,color,transform] duration-300 ${isActive && !plain ? "line-active" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          onJump(index);
        }}
        style={{
          // The size is set once, around all the lines.
          fontSize: heading ? "1.15em" : "1em",
          lineHeight,
          fontWeight: isActive
            ? Math.min(fontWeight + 100, 900)
            : heading && !plain
              ? 700
              : fontWeight,
          fontFamily,
          padding: heading ? "0.4em 0 0.2em" : "0.2em 0",
          color: isActive ? highlightColor : textColor,
          opacity,
          textShadow: isActive && !plain
            ? `0 0 30px ${highlightColor}50, 0 0 60px ${highlightColor}25, 0 0 100px ${highlightColor}10`
            : "none",
          transform: isActive ? "scale(1.02)" : "scale(1)",
          transformOrigin:
            textAlign === "left"
              ? "left center"
              : textAlign === "right"
                ? "right center"
                : "center",
          letterSpacing: heading ? "0.01em" : undefined,
        }}
      >
        {/* Soft radial glow behind active line */}
        {isActive && !plain && (
          <div
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background: `radial-gradient(ellipse 80% 100% at 50% 50%, ${highlightColor}08 0%, transparent 70%)`,
              margin: "-0.3em -1em",
              borderRadius: "0.5em",
            }}
          />
        )}
        {render ? render(displayLine(line), index - currentLine) : displayLine(line)}
      </div>
    );
  }
);

TeleprompterLine.displayName = "TeleprompterLine";

export default TeleprompterLine;
