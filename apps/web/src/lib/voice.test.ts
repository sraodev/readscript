import assert from "node:assert/strict";
import { test } from "node:test";
import { loudness, speakingTime } from "./voice.ts";

const LINE = "Stop, and it waits.";

test("a voice is silent before a line starts and after it ends", () => {
  assert.equal(loudness(LINE, -1), 0);
  assert.equal(loudness(LINE, speakingTime(LINE) + 1), 0);
  assert.equal(loudness("", 100), 0);
});

test("every word is heard, with a gap before the next one", () => {
  const levels = Array.from({ length: Math.floor(speakingTime(LINE)) }, (_, ms) => loudness(LINE, ms));
  const peaks = levels.filter((level, ms) => level > 0.3 && level >= (levels[ms - 1] ?? 0) && level > (levels[ms + 1] ?? 0));
  assert.equal(peaks.length, 4);
  assert.ok(levels.every((level) => level >= 0 && level <= 1));
});

test("a longer line takes longer to say", () => {
  assert.ok(speakingTime("This page is a teleprompter.") > speakingTime(LINE));
});
