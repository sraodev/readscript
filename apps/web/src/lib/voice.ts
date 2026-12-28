const PER_WORD = 90;
const PER_LETTER = 55;

const wordsOf = (line: string) => line.split(/\s+/).filter(Boolean);
const lengthOf = (word: string) => PER_WORD + word.length * PER_LETTER;

/** How long a line takes to say, in milliseconds. */
export function speakingTime(line: string): number {
  return wordsOf(line).reduce((total, word) => total + lengthOf(word), 0);
}

/** How loud a voice reading the line is after so many milliseconds, from 0 to 1. Longer words are louder. */
export function loudness(line: string, ms: number): number {
  if (ms < 0) return 0;
  let start = 0;
  for (const word of wordsOf(line)) {
    const length = lengthOf(word);
    if (ms < start + length) {
      return Math.sin((Math.PI * (ms - start)) / length) * Math.min(1, 0.45 + word.length * 0.07);
    }
    start += length;
  }
  return 0;
}
