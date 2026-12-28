import { breakLine } from "@/hooks/useSmartLines";
import { displayLine, parseLines } from "@/lib/teleprompter-utils";

/** The script's lines as they are read aloud, without heading marks. */
function spokenLines(content: string): string[] {
  return parseLines(content).map(displayLine);
}

export function scriptWords(content: string): string[] {
  return spokenLines(content).flatMap((line) => line.split(/\s+/));
}

/**
 * Breaks the script into lines of words, each no wider than `maxWidth` pixels
 * in `font`, split where a speaker would pause. Needs a browser to measure text.
 */
export function breakIntoLines(content: string, maxWidth: number, font: string): string[][] {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) throw new Error("Text cannot be measured without a 2D canvas");
  context.font = font;
  const measure = (text: string) => context.measureText(text).width;
  return spokenLines(content)
    .flatMap((line) => breakLine(line, measure, maxWidth))
    .map((line) => line.split(/\s+/));
}
