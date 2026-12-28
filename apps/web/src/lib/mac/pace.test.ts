import assert from "node:assert/strict";
import { test } from "node:test";
import { finishSeconds, lineSeconds, secondsLeft, wpmToFinishIn } from "./pace.ts";

const lines = [["Good", "evening,", "everyone."], ["Thank", "you", "for", "being"], ["here", "tonight."]];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

test("the lines together take exactly the script's reading time", () => {
  // 9 words at 180 words a minute is 3 seconds
  assert.ok(Math.abs(sum(lineSeconds(lines, 180)) - 3) < 1e-9);
});

test("a line that ends a sentence stays up longer than its words alone need", () => {
  const [first, second] = lineSeconds([["One", "two."], ["three", "four"]], 120);
  assert.ok(first > second);
});

test("finish time is shown to the nearest five seconds", () => {
  assert.equal(finishSeconds(128, 150), 50);
  assert.equal(finishSeconds(1, 150), 5);
});

test("choosing a finish time sets the pace that meets it", () => {
  assert.equal(finishSeconds(128, wpmToFinishIn(128, 60)), 60);
});

test("the pace stays within what a person can read aloud", () => {
  assert.equal(wpmToFinishIn(128, 5), 300);
  assert.equal(wpmToFinishIn(128, 3600), 60);
});

test("time left counts the rest of this line and all later lines", () => {
  const seconds = [2, 4, 6];
  assert.equal(secondsLeft(seconds, 0, 0), 12);
  assert.equal(secondsLeft(seconds, 1, 0.5), 8);
  assert.equal(secondsLeft(seconds, 3, 0), 0);
});
