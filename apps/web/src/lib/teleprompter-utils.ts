/**
 * Shared utilities for the teleprompter.
 * Single source of truth for line parsing, heading detection, and theme logic.
 */

/** Parse raw script content into non-empty trimmed lines. */
export function parseLines(content: string): string[] {
  return content
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

/** Detect heading lines: starts with # or ALL CAPS (2+ words, 6+ chars). */
export function isHeading(line: string): boolean {
  if (line.startsWith("#")) return true;
  const words = line.replace(/[^a-zA-Z\s]/g, "").trim().split(/\s+/);
  if (words.length >= 2 && words.join("").length >= 6) {
    return line === line.toUpperCase() && /[A-Z]/.test(line);
  }
  return false;
}

/** Strip markdown heading markers for display. */
export function displayLine(line: string): string {
  return line.replace(/^#{1,6}\s+/, "");
}

/** The script's words in the order they are read aloud, without heading marks. */
export function scriptWords(content: string): string[] {
  return parseLines(content).flatMap((line) => displayLine(line).split(/\s+/));
}

/** Where each section starts: how many words come before its heading. */
export function sectionStarts(content: string): number[] {
  const starts: number[] = [];
  let words = 0;
  for (const line of parseLines(content)) {
    if (isHeading(line)) starts.push(words);
    words += displayLine(line).split(/\s+/).length;
  }
  return starts;
}

/** The first section after `position`, or `position` itself in the last one. */
export function nextSection(starts: number[], position: number): number {
  return starts.find((start) => start > position) ?? position;
}

/** The start of the section being read. From there, the section before it, and before the first, the top. */
export function previousSection(starts: number[], position: number): number {
  return starts.findLast((start) => start < position) ?? 0;
}

/** Format total seconds as "M:SS". */
export function formatTime(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = Math.floor(totalSec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Determine if a hex color is "light" (for contrast-aware UI). */
export function isLightBackground(hex: string): boolean {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 128;
}

/** Contrast-aware CSS class sets for controls UI. */
export function getThemeClasses(isLight: boolean) {
  return {
    ctrlBg: isLight
      ? "bg-black/10 border-black/10"
      : "bg-white/[0.06] border-white/[0.06]",
    ctrlText: isLight ? "text-black/75" : "text-white/80",
    ctrlHover: isLight
      ? "hover:text-black hover:bg-black/10"
      : "hover:text-white hover:bg-white/10",
    ctrlDivider: isLight ? "bg-black/10" : "bg-white/[0.08]",
    ctrlActive: isLight ? "bg-black/15 text-black" : "bg-white/15 text-white",
    markerColor: isLight ? "border-black/[0.08]" : "border-white/[0.08]",
    muted: isLight ? "text-black/20" : "text-white/15",
    subtle: isLight ? "text-black/40" : "text-white/30",
    subtleHover: isLight
      ? "text-black/40 hover:text-black/70 hover:bg-black/5"
      : "text-white/35 hover:text-white/70 hover:bg-white/5",
    panelBg: isLight ? "border-black/10 bg-white/80" : "border-white/[0.06] bg-black/80",
    overlayCard: isLight
      ? "border-black/10 bg-white/90 text-black"
      : "border-white/10 bg-white/[0.06] text-white",
    overlayLabel: isLight ? "text-black/50" : "text-white/50",
    overlayBtn: isLight
      ? "bg-black/10 text-black hover:bg-black/15"
      : "bg-white/10 text-white hover:bg-white/15",
    overlayClose: isLight
      ? "text-black/40 hover:text-black"
      : "text-white/40 hover:text-white",
    summaryTrigger: isLight
      ? "border-black/10 bg-white/80 text-black/70 hover:text-black"
      : "border-white/10 bg-white/[0.06] text-white/60 hover:text-white",
    timerBg: isLight
      ? "bg-black/5 text-black/65"
      : "bg-white/[0.04] text-white/60",
    fillerBadge: isLight
      ? "bg-amber-100 text-amber-700"
      : "bg-amber-500/15 text-amber-400",
  } as const;
}
