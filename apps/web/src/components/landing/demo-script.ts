// The script the page's demos read, and where a reader is in it at a given beat.

const LINES = [
  "Good evening, everyone.",
  "Thank you for being here tonight.",
  "I want to talk about what happens",
  "before you speak.",
  "The hours of rehearsal.",
  "The cards you never use.",
  "Tonight I only need to look up.",
].map((line) => line.split(" "));

// Silent beats after the last word, before the script starts again.
const REST = 3;

const WORDS = LINES.reduce((sum, line) => sum + line.length, 0);

export interface DemoFrame {
  previous: string;
  /** The words of the line being read. */
  words: string[];
  /** How many of those words have been spoken. */
  spoken: number;
  next: string;
}

/** The demo one word further on with each beat. It holds on the finished last line, then starts again. */
export function demoFrame(beat: number): DemoFrame {
  let spoken = beat % (WORDS + REST);
  let at = 0;
  while (at < LINES.length - 1 && spoken >= LINES[at].length) {
    spoken -= LINES[at].length;
    at += 1;
  }
  return {
    previous: at > 0 ? LINES[at - 1].join(" ") : "",
    words: LINES[at],
    spoken: Math.min(spoken, LINES[at].length),
    next: at + 1 < LINES.length ? LINES[at + 1].join(" ") : "",
  };
}
