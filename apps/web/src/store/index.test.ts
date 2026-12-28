import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

// The parts of a browser that saving needs.
const saved = new Map<string, string>();
const localStorage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => void saved.set(key, value),
  removeItem: (key: string) => void saved.delete(key),
};
const browser = Object.assign(new EventTarget(), { localStorage });
Object.assign(globalThis, { window: browser });

const { useAppStore } = await import("./index.ts");

const KEY = "readscript-storage";
const store = () => useAppStore.getState();
const savedScripts = () =>
  JSON.parse(saved.get(KEY)!).state.scripts.map(({ title, content }: { title: string; content: string }) => [title, content]);

beforeEach(() => useAppStore.setState({ scripts: [], activeScriptId: null }));

test("the first thing typed is saved as a new script", () => {
  store().editActiveScript({ content: "G" });
  assert.deepEqual(savedScripts(), [["", "G"]]);
});

test("typing more changes the same script", () => {
  store().editActiveScript({ content: "G" });
  store().editActiveScript({ content: "Good evening" });
  store().editActiveScript({ title: "Welcome" });
  assert.deepEqual(savedScripts(), [["Welcome", "Good evening"]]);
});

test("a script with nothing left in it is removed", () => {
  store().editActiveScript({ content: "G" });
  store().editActiveScript({ content: "" });
  assert.deepEqual(savedScripts(), []);
  assert.equal(store().activeScriptId, null);
});

test("importing a file leaves the open script alone", () => {
  store().addScript("Mine", "My words");
  store().importScript("report", "From a file");
  assert.deepEqual(savedScripts(), [["report", "From a file"], ["Mine", "My words"]]);
});

test("importing fills a script that has only a title, and keeps the title", () => {
  store().editActiveScript({ title: "My talk" });
  store().importScript("report", "From a file");
  assert.deepEqual(savedScripts(), [["My talk", "From a file"]]);
});

test("a script saved in another tab is kept, and this tab stays on its own script", async () => {
  const mine = store().addScript("Mine", "My words");
  const { state, version } = JSON.parse(saved.get(KEY)!);
  const theirs = { id: "theirs", title: "Theirs", content: "Other words", createdAt: 1, updatedAt: 1 };
  saved.set(KEY, JSON.stringify({ state: { ...state, scripts: [theirs, ...state.scripts], activeScriptId: "theirs" }, version }));
  browser.dispatchEvent(Object.assign(new Event("storage"), { key: KEY }));
  await Promise.resolve();

  store().editActiveScript({ content: "My new words" });
  assert.equal(store().activeScriptId, mine);
  assert.deepEqual(savedScripts(), [["Theirs", "Other words"], ["Mine", "My new words"]]);
});
