import type { Script } from "@/store";

export interface ScriptGroup {
  /** Null for the scripts that are in no folder. */
  folder: string | null;
  scripts: Script[];
}

/** The scripts that hold every word of the search, those without a folder first and then folder by folder. */
export function groupScripts(scripts: Script[], search: string): ScriptGroup[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = new Map<string, Script[]>();
  for (const script of scripts) {
    const folder = script.folder ?? "";
    const text = `${script.title}\n${script.content}\n${folder}`.toLowerCase();
    if (!words.every((word) => text.includes(word))) continue;
    groups.set(folder, [...(groups.get(folder) ?? []), script]);
  }
  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([folder, inFolder]) => ({ folder: folder || null, scripts: inFolder }));
}

/** What was typed as a folder, or undefined for none. */
export const folderName = (typed: string): string | undefined => typed.trim() || undefined;

export function folderNames(scripts: Script[]): string[] {
  return [...new Set(scripts.flatMap(({ folder }) => folder ?? []))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}
