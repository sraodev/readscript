/**
 * Voice following: works out how far through the script the speaker is,
 * from the text the speech recognizer has heard so far.
 */

/** How many of the last heard words are compared with the script. */
const TAIL = 4;
/** How far ahead two matching words in a row may move the position. */
const NEAR = 12;
/** How far ahead three matching words may move it, after skipped lines. */
const FAR = 60;

function normalize(word: string): string {
  return word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function heardWords(text: string): string[] {
  return text.split(/\s+/).map(normalize).filter(Boolean);
}

/** Equal, or one letter apart for longer words ("hour" and "hours"), since recognizers mishear endings. */
function alike(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (
    end < a.length - start &&
    end < b.length - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  ) {
    end++;
  }
  return start + end >= Math.max(a.length, b.length) - 1;
}

export interface Follower {
  /**
   * @param position how many script words have been spoken so far
   * @param heard the recognizer's current text, which grows and is revised as the person speaks
   * @returns the new position, never less than `position`
   */
  advance(position: number, heard: string): number;
}

export function createFollower(scriptWords: string[]): Follower {
  // Words that are only punctuation, such as a dash, are never heard, so they become "".
  const script = scriptWords.map(normalize);
  let previous: string[] = [];

  const skipUnspoken = (index: number) => {
    while (index < script.length && script[index] === "") index++;
    return index;
  };

  return {
    advance(position, heard) {
      const words = heardWords(heard);
      let same = 0;
      while (same < words.length && same < previous.length && words[same] === previous[same]) same++;
      const hasNewWords = words.length > same;
      previous = words;
      // The recognizer repeats its text many times; only new words can move the position.
      if (!hasNewWords) return position;

      const tail = words.slice(-TAIL);
      const start = skipUnspoken(position);
      let best = position;
      let bestScore = 0;
      let spokenAhead = 0;

      for (let end = start + 1; end <= script.length && spokenAhead < FAR; end++) {
        if (script[end - 1] === "") continue;
        spokenAhead++;
        // The last heard word has to be the script word just before the new position.
        if (!alike(script[end - 1], tail[tail.length - 1])) continue;

        let score = 1;
        let at = end - 2;
        for (let t = tail.length - 2; t >= 0; t--, at--) {
          while (at >= 0 && script[at] === "") at--;
          if (at < 0) break;
          if (alike(script[at], tail[t])) score++;
        }

        const needed = spokenAhead === 1 ? 1 : spokenAhead <= NEAR ? 2 : 3;
        if (score >= needed && score > bestScore) {
          best = end;
          bestScore = score;
        }
      }

      return best === position ? position : skipUnspoken(best);
    },
  };
}
