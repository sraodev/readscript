import assert from "node:assert/strict";
import { test } from "node:test";
import { readGuide } from "./guides.ts";

test("a guide's title and sections can be linked to", () => {
  const guide = readGuide("web-app");
  assert.equal(guide.id, "web-app");
  assert.equal(guide.title, "Use the web app");
  const keys = guide.sections.find(({ text }) => text === "Keys while you read");
  assert.equal(keys?.id, "web-app-keys-while-you-read");
  assert.ok(guide.html.includes(`<h3 id="${keys.id}">Keys while you read</h3>`));
  assert.ok(!guide.html.includes("<h1"), "the page prints the title itself");
});

test("links to this website stay on the copy being read", () => {
  assert.ok(readGuide("web-app").html.includes('href="/app"'));
});

test("links to another guide stay on the website", () => {
  assert.ok(readGuide("privacy").html.includes('href="/help#ai-apps"'));
});

test("links to other files in the project open on GitHub", () => {
  assert.ok(readGuide("privacy").html.includes('href="https://github.com/sraodev/readscript/blob/main/SECURITY.md"'));
});

test("every section has its own id on the help page", () => {
  const ids = ["install", "web-app", "mac-app", "ai-apps"].map(readGuide).flatMap(({ id, sections }) => [id, ...sections.map((s) => s.id)]);
  assert.equal(new Set(ids).size, ids.length);
});
