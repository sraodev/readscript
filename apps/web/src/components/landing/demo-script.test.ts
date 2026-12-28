import assert from "node:assert/strict";
import { test } from "node:test";
import { demoFrame } from "./demo-script.ts";

test("the demo starts on the first line with nothing spoken", () => {
  const frame = demoFrame(0);
  assert.equal(frame.previous, "");
  assert.equal(frame.words.join(" "), "Good evening, everyone.");
  assert.equal(frame.spoken, 0);
  assert.equal(frame.next, "Thank you for being here tonight.");
});

test("each beat speaks one more word, then moves to the next line", () => {
  assert.equal(demoFrame(2).spoken, 2);
  const frame = demoFrame(3);
  assert.equal(frame.previous, "Good evening, everyone.");
  assert.equal(frame.words.join(" "), "Thank you for being here tonight.");
  assert.equal(frame.spoken, 0);
});

test("the last line stays fully spoken for a moment, then the script starts again", () => {
  const words = 35;
  const done = demoFrame(words);
  assert.equal(done.words.join(" "), "Tonight I only need to look up.");
  assert.equal(done.spoken, done.words.length);
  assert.equal(done.next, "");
  assert.deepEqual(demoFrame(words + 2), done);
  assert.deepEqual(demoFrame(words + 3), demoFrame(0));
});
