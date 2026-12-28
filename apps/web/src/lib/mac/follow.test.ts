import assert from "node:assert/strict";
import { test } from "node:test";
import { createFollower } from "./follow.ts";

const words = (text: string) => text.split(/\s+/);

/** Feeds the recognizer's growing text one word at a time, as it arrives live. */
function speak(script: string, said: string, from = 0): number {
  const follower = createFollower(words(script));
  let position = from;
  const heard: string[] = [];
  for (const word of words(said)) {
    heard.push(word);
    position = follower.advance(position, heard.join(" "));
  }
  return position;
}

const SCRIPT = "Good evening, everyone. Thank you for being here tonight. I want to talk about what happens before you speak.";

test("reading the script straight through reaches the end", () => {
  assert.equal(speak(SCRIPT, SCRIPT), words(SCRIPT).length);
});

test("stays put while the speaker says words that are not in the script", () => {
  assert.equal(speak(SCRIPT, "good evening um so yeah basically"), 2);
});

test("catches up after the speaker skips a few words", () => {
  assert.equal(speak(SCRIPT, "good evening thank you for being"), 7);
});

test("catches up after a skipped sentence when several words in a row match", () => {
  assert.equal(speak(SCRIPT, "good evening what happens before you"), 18);
});

test("a single common word far ahead does not move the position", () => {
  assert.equal(speak(SCRIPT, "good evening you"), 2);
});

test("a misheard word does not stop the position moving on", () => {
  assert.equal(speak(SCRIPT, "good evening everyone thank you for bean here tonight"), 9);
});

test("the same text heard twice counts once", () => {
  const follower = createFollower(words("Thank you. Thank you all."));
  const first = follower.advance(0, "thank you");
  assert.equal(first, 2);
  assert.equal(follower.advance(first, "thank you"), 2);
});

test("carries on when the recognizer starts its text again", () => {
  const follower = createFollower(words(SCRIPT));
  let position = follower.advance(0, "good evening everyone");
  position = follower.advance(position, "thank");
  position = follower.advance(position, "thank you for");
  assert.equal(position, 6);
});

test("never moves backwards", () => {
  assert.equal(speak(SCRIPT, "good evening", 9), 9);
});

test("steps over words that are only punctuation", () => {
  assert.equal(speak("Slow down — then breathe.", "slow down then"), 4);
});
