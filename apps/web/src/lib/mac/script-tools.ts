import type { useAppStore } from "@/store";
import { scriptWords } from "../teleprompter-utils.ts";
import { folderName } from "./script-list.ts";
import type { ScriptReply, ScriptRequest } from "./bridge";

type Store = ReturnType<typeof useAppStore.getState>;

/** Said to the AI app, which can then correct itself or tell the person. */
class Refusal extends Error {}

function text(input: Record<string, unknown>, key: string): string {
  const value = input[key];
  if (typeof value !== "string") throw new Refusal(`${key} is missing. It has to be text.`);
  return value;
}

/** Does what an AI app asked with the scripts. The tools are described in apps/mac/helper/McpServer.swift. */
function run(store: Store, { tool, input }: ScriptRequest): unknown {
  const { scripts, activeScriptId, addScript, updateScript, deleteScript, setActiveScript } = store;

  if (tool === "list_scripts") {
    return scripts
      .filter(({ title, content }) => title || content)
      .map(({ id, title, content, folder, updatedAt }) => ({
        id,
        title: title || "Untitled",
        folder,
        words: scriptWords(content).length,
        changed: new Date(updatedAt).toISOString(),
      }));
  }

  if (tool === "create_script") {
    const title = text(input, "title");
    const content = text(input, "content");
    const open = scripts.find((script) => script.id === activeScriptId);
    const folder = input.folder === undefined ? undefined : folderName(text(input, "folder"));
    const id = addScript(title, content);
    if (folder) updateScript(id, { folder });
    // Someone may be typing, so the script they have open stays open. An empty one makes way.
    if (open?.title || open?.content) setActiveScript(open.id);
    else if (open) deleteScript(open.id);
    return { id };
  }

  const id = text(input, "id");
  const script = scripts.find((candidate) => candidate.id === id);
  if (!script) throw new Refusal("There is no script with this id. Call list_scripts for the current ones.");

  if (tool === "read_script") {
    return { id, title: script.title, version: script.updatedAt, content: script.content };
  }

  if (tool === "update_script") {
    if (input.version !== script.updatedAt) {
      throw new Refusal("The script has changed since this version. Call read_script and make the change to the new text.");
    }
    const updates = {
      ...(input.title !== undefined && { title: text(input, "title") }),
      ...(input.content !== undefined && { content: text(input, "content") }),
      ...(input.folder !== undefined && { folder: folderName(text(input, "folder")) }),
    };
    if (Object.keys(updates).length === 0) throw new Refusal("Give a new title, content or folder.");
    updateScript(id, updates);
    return { id };
  }

  if (tool === "start_script") {
    if (scriptWords(script.content).length === 0) throw new Refusal("This script has no words to read.");
    setActiveScript(id);
    return { id };
  }

  throw new Refusal(`ReadScript has no tool called ${tool}.`);
}

export function answerScriptTool(store: Store, request: ScriptRequest): ScriptReply {
  try {
    return { text: JSON.stringify(run(store, request)) };
  } catch (error) {
    if (error instanceof Refusal) return { error: error.message };
    throw error;
  }
}
