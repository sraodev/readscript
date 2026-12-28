import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const saved = new Map<string, string>();
const localStorage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => void saved.set(key, value),
  removeItem: (key: string) => void saved.delete(key),
};
Object.assign(globalThis, { window: Object.assign(new EventTarget(), { localStorage }) });

const { useAppStore } = await import("../../store/index.ts");
const { answerScriptTool } = await import("./script-tools.ts");

const store = () => useAppStore.getState();
const ask = (tool: string, input: Record<string, unknown> = {}) => answerScriptTool(store(), { tool, input });
const data = (reply: { text?: string }) => JSON.parse(reply.text!);

beforeEach(() => useAppStore.setState({ scripts: [], activeScriptId: null }));

test("listing leaves out a script nobody has written in yet", () => {
  store().addScript("Welcome", "# Hello\nGood evening everyone.");
  store().addScript("", "");
  const list = data(ask("list_scripts"));
  assert.deepEqual(list.map(({ title, words }: { title: string; words: number }) => [title, words]), [["Welcome", 4]]);
});

test("a new script does not take the place of the one being written", () => {
  const mine = store().addScript("Mine", "My words");
  ask("create_script", { title: "Welcome", content: "Good evening." });
  assert.equal(store().activeScriptId, mine);
  assert.deepEqual(store().scripts.map(({ title }) => title), ["Welcome", "Mine"]);
});

test("a new script opens in place of an empty one", () => {
  store().addScript("", "");
  const { id } = data(ask("create_script", { title: "Welcome", content: "Good evening." }));
  assert.equal(store().activeScriptId, id);
  assert.equal(store().scripts.length, 1);
});

test("an update with the version that was read replaces the text", () => {
  const { id } = data(ask("create_script", { title: "Welcome", content: "Good evening." }));
  const { version } = data(ask("read_script", { id }));
  ask("update_script", { id, version, content: "Good morning." });
  const { title, content } = data(ask("read_script", { id }));
  assert.deepEqual([title, content], ["Welcome", "Good morning."]);
});

test("an update made from an older version is refused, and nothing is lost", () => {
  const { id } = data(ask("create_script", { title: "Welcome", content: "Good evening." }));
  const { version } = data(ask("read_script", { id }));
  useAppStore.setState({ scripts: [{ ...store().scripts[0], content: "Typed by hand", updatedAt: version + 1 }] });
  assert.match(ask("update_script", { id, version, content: "Good morning." }).error!, /changed/);
  assert.equal(store().scripts[0].content, "Typed by hand");
});

test("an update has to change something", () => {
  const { id } = data(ask("create_script", { title: "Welcome", content: "Good evening." }));
  const { version } = data(ask("read_script", { id }));
  assert.match(ask("update_script", { id, version }).error!, /title, content or folder/);
});

test("starting a script makes it the current one", () => {
  const first = store().addScript("First", "One two");
  store().addScript("Second", "Three four");
  assert.ok(ask("start_script", { id: first }).text);
  assert.equal(store().activeScriptId, first);
});

test("a script with no words cannot be started", () => {
  const id = store().addScript("Title only", " \n");
  assert.match(ask("start_script", { id }).error!, /no words/);
});

test("an unknown id and missing text are explained", () => {
  assert.match(ask("read_script", { id: "nope" }).error!, /list_scripts/);
  assert.match(ask("create_script", { title: "Welcome" }).error!, /content/);
});

test("an AI app sees the folders and can choose one", () => {
  const id = JSON.parse(ask("create_script", { title: "Episode 3", content: "Salt.", folder: " Podcast " }).text!).id;
  const listed = () => JSON.parse(ask("list_scripts").text!).find((script: { id: string }) => script.id === id);
  assert.equal(listed().folder, "Podcast");
  const { version } = JSON.parse(ask("read_script", { id }).text!);
  assert.equal(ask("update_script", { id, version, folder: "" }).error, undefined);
  assert.equal("folder" in listed(), false);
});
