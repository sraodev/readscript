import assert from "node:assert/strict";
import { test } from "node:test";
import { moveWithPage } from "./page-scroll.ts";

const END = 1000;

test("a script that has not started moves evenly with the page", () => {
  assert.equal(moveWithPage(0, END, 0, 0.25), 250);
  assert.equal(moveWithPage(250, END, 0.25, 0.5), 500);
});

test("a script that has already played a bit still ends when the page does", () => {
  let position = 300;
  for (const [from, to] of [[0, 0.4], [0.4, 0.7], [0.7, 1]]) position = moveWithPage(position, END, from, to);
  assert.equal(position, END);
});

test("going back to the top brings back the first line", () => {
  assert.equal(moveWithPage(700, END, 0.5, 0), 0);
  assert.equal(moveWithPage(700, END, 0.5, 0.25), 350);
});

test("a page that did not move leaves the script alone", () => {
  assert.equal(moveWithPage(700, END, 0, 0), 700);
  assert.equal(moveWithPage(END, END, 1, 1), END);
});
