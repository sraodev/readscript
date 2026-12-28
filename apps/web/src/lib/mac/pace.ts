/** Reading pace for timed scrolling: how long each line stays up, and the finish time. */

export const DEFAULT_WPM = 150;
const MIN_WPM = 60;
const MAX_WPM = 300;

export function clampWpm(wpm: number): number {
  return Math.min(MAX_WPM, Math.max(MIN_WPM, wpm));
}

/**
 * Seconds each line stays current. Together they take exactly words / wpm minutes.
 * A line that ends a sentence counts one extra word, for the breath that follows it.
 */
export function lineSeconds(lines: string[][], wpm: number): number[] {
  const wordCount = lines.reduce((total, line) => total + line.length, 0);
  const beats = lines.map((line) => line.length + (/[.!?]["')\]]?$/.test(line[line.length - 1] ?? "") ? 1 : 0));
  const totalBeats = beats.reduce((a, b) => a + b, 0);
  if (totalBeats === 0) return [];
  const total = (wordCount / wpm) * 60;
  return beats.map((beat) => (beat / totalBeats) * total);
}

/** The finish time shown to the user, in seconds, to the nearest five. */
export function finishSeconds(wordCount: number, wpm: number): number {
  return Math.max(5, Math.round(((wordCount / wpm) * 60) / 5) * 5);
}

/** The pace that finishes `wordCount` words in `seconds`, kept within a speakable range. */
export function wpmToFinishIn(wordCount: number, seconds: number): number {
  return clampWpm((wordCount / seconds) * 60);
}

/** Seconds of reading left from `fraction` of the way through line `line`. */
export function secondsLeft(seconds: number[], line: number, fraction: number): number {
  let left = 0;
  for (let i = line; i < seconds.length; i++) left += i === line ? seconds[i] * (1 - fraction) : seconds[i];
  return left;
}
