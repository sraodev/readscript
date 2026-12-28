import assert from "node:assert/strict";
import { test } from "node:test";
import { nextSection, previousSection, scriptWords, sectionStarts } from "./teleprompter-utils.ts";

const SCRIPT = `Good evening.

# The first year
We had one room and a kettle.

SECOND YEAR
Then we had two.`;

test("a section starts at its heading, counted in words as they are read aloud", () => {
  const words = scriptWords(SCRIPT);
  assert.deepEqual(sectionStarts(SCRIPT).map((start) => words[start]), ["The", "SECOND"]);
});

test("a script without headings has no sections", () => {
  assert.deepEqual(sectionStarts("Good evening.\nThank you."), []);
});

test("next goes to the first section after the current word, and stays put after the last", () => {
  const starts = [2, 12];
  assert.equal(nextSection(starts, 0), 2);
  assert.equal(nextSection(starts, 2), 12);
  assert.equal(nextSection(starts, 12), 12);
});

test("previous goes to the start of this section, then to the one before, then to the top", () => {
  const starts = [2, 12];
  assert.equal(previousSection(starts, 15), 12);
  assert.equal(previousSection(starts, 12), 2);
  assert.equal(previousSection(starts, 2), 0);
});
