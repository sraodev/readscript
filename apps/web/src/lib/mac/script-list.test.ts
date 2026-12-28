import assert from "node:assert/strict";
import { test } from "node:test";
import { groupScripts } from "./script-list.ts";

const script = (title: string, content = "", folder?: string) => ({ id: title, title, content, folder, createdAt: 0, updatedAt: 0 });
const list = [
  script("Welcome", "Good evening, everyone."),
  script("Episode 10", "Today we talk about bread.", "Podcast"),
  script("Trailer", "One loaf. One week.", "Bakery"),
  script("Episode 2", "Today we talk about salt.", "Podcast"),
];
const shown = (search: string) => groupScripts(list, search).map(({ folder, scripts }) => [folder, scripts.map((s) => s.title)]);

test("scripts without a folder come first, then the folders by name", () => {
  assert.deepEqual(shown(""), [
    [null, ["Welcome"]],
    ["Bakery", ["Trailer"]],
    ["Podcast", ["Episode 10", "Episode 2"]],
  ]);
});

test("the search looks in titles, texts and folder names, in any case", () => {
  assert.deepEqual(shown("WELCOME"), [[null, ["Welcome"]]]);
  assert.deepEqual(shown("bread"), [["Podcast", ["Episode 10"]]]);
  assert.deepEqual(shown("bakery"), [["Bakery", ["Trailer"]]]);
});

test("every word of the search has to be there, in any order", () => {
  assert.deepEqual(shown("  salt podcast "), [["Podcast", ["Episode 2"]]]);
  assert.deepEqual(shown("salt bread"), []);
});
