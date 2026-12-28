"use client";

import { ChevronDown, Plus } from "lucide-react";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { importDocument, importGoogleDoc, type ImportResult } from "@/lib/document-importer";
import { folderName, folderNames, groupScripts } from "@/lib/mac/script-list";
import { answerScriptTool } from "@/lib/mac/script-tools";
import { scriptWords } from "@/lib/teleprompter-utils";
import { useAppStore, type Script } from "@/store";
import { StartMenu } from "./StartMenu";

const PROBLEM_MS = 8000;
const LINK = "h-11 text-[15px] font-medium text-[#F4F4F6] underline decoration-[#5C5C66] underline-offset-[5px]";

const isBlank = (script: Script) => !script.title && !script.content;

/** The main window: the list of scripts, the script being written, and Start. */
export function ScriptWindow() {
  const { scripts, activeScriptId, addScript, updateScript, deleteScript, setActiveScript } = useAppStore();
  const active = scripts.find((script) => script.id === activeScriptId) ?? null;
  const wordCount = useMemo(() => scriptWords(active?.content ?? "").length, [active?.content]);

  const [search, setSearch] = useState("");
  const groups = useMemo(() => groupScripts(scripts, search), [scripts, search]);
  const folders = useMemo(() => folderNames(scripts), [scripts]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [askingForLink, setAskingForLink] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // There is always a script to type into.
  useEffect(() => {
    if (active) return;
    if (scripts.length > 0) setActiveScript(scripts[0].id);
    else addScript("", "");
  }, [active, scripts, addScript, setActiveScript]);

  const newScript = useCallback(() => {
    const blank = scripts.find(isBlank);
    if (blank) setActiveScript(blank.id);
    else addScript("", "");
    setSearch("");
    titleRef.current?.focus();
  }, [scripts, addScript, setActiveScript]);

  const deleteActive = useCallback(async () => {
    if (!active) return;
    if (await window.readscript.scripts.confirmDelete(active.title || "Untitled")) deleteScript(active.id);
  }, [active, deleteScript]);

  const exportActive = useCallback(async () => {
    if (!active) return;
    setProblem(
      active.content.trim()
        ? await window.readscript.scripts.exportText(active.title || "Untitled", active.content)
        : "This script has no text to export yet.",
    );
  }, [active]);

  // From the File menu and a script's right-click menu.
  useEffect(() => {
    const commands = {
      new: newScript,
      delete: deleteActive,
      export: exportActive,
      find: () => searchRef.current?.focus(),
    };
    return window.readscript.scripts.onCommand((command) => commands[command]());
  }, [newScript, deleteActive, exportActive]);

  useEffect(
    () => window.readscript.scripts.onRequest((request) => answerScriptTool(useAppStore.getState(), request)),
    [],
  );

  const importScript = async (load: () => Promise<ImportResult>) => {
    setProblem(null);
    try {
      const { title, content } = await load();
      if (active && isBlank(active)) updateScript(active.id, { title, content });
      else addScript(title, content);
      setAskingForLink(false);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    if (!problem) return;
    const timer = setTimeout(() => setProblem(null), PROBLEM_MS);
    return () => clearTimeout(timer);
  }, [problem]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!startRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div
      className="flex h-screen bg-[#0C0C0E]"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) importScript(() => importDocument(file));
      }}
    >
      <nav aria-label="Scripts" className="flex w-[232px] flex-none flex-col bg-[#131316] px-3">
        {/* The window's close, minimise and zoom buttons sit at the left of this strip. */}
        <div className="flex h-[60px] flex-none items-center justify-between pl-[72px] [-webkit-app-region:drag]">
          <p className="text-[14px] font-semibold tracking-[-0.01em] text-[#F4F4F6]">
            ReadScript<span className="text-[#EF3934]">.</span>
          </p>
          <button
            type="button"
            aria-label="New script"
            onClick={newScript}
            className="glass-button size-8 [-webkit-app-region:no-drag]"
          >
            <Plus aria-hidden size={16} strokeWidth={2.25} />
          </button>
        </div>
        {scripts.length > 1 && (
          <input
            ref={searchRef}
            type="search"
            aria-label="Search scripts"
            placeholder="Search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setSearch("");
              if (event.key === "Enter" && groups.length > 0) setActiveScript(groups[0].scripts[0].id);
            }}
            className="mb-3 h-9 flex-none rounded-lg bg-white/[0.05] px-3 text-[14px] text-[#F4F4F6] outline-none placeholder:text-[#9C9CA5] focus:bg-white/[0.08] [&::-webkit-search-cancel-button]:grayscale"
          />
        )}
        <div className="flex min-h-0 flex-col gap-0.5 overflow-y-auto pb-3">
          {groups.map(({ folder, scripts: inFolder }) => (
            <Fragment key={folder ?? ""}>
              {folder && <h2 className="mt-4 flex-none truncate px-3 pb-1 text-[13px] text-[#85858E]">{folder}</h2>}
              {inFolder.map((script) => (
                <button
                  key={script.id}
                  type="button"
                  aria-current={script.id === activeScriptId}
                  onClick={() => setActiveScript(script.id)}
                  onContextMenu={() => {
                    setActiveScript(script.id);
                    window.readscript.scripts.showMenu();
                  }}
                  className={`h-9 flex-none truncate rounded-lg px-3 text-left text-[14px] ${
                    script.id === activeScriptId
                      ? "bg-white/[0.08] font-medium text-[#F4F4F6]"
                      : "text-[#9C9CA5] hover:text-[#F4F4F6]"
                  }`}
                >
                  {script.title || "Untitled"}
                </button>
              ))}
            </Fragment>
          ))}
          {groups.length === 0 && search && <p className="px-3 py-2 text-[14px] text-[#9C9CA5]">No script has these words.</p>}
        </div>
      </nav>

      <main className="relative min-w-0 flex-1">
        <div className="absolute inset-x-0 top-0 z-10 h-[60px] [-webkit-app-region:drag]" />

        <div ref={startRef}>
          <div
            className={`absolute top-3 right-4 z-20 flex rounded-full [-webkit-app-region:no-drag] ${
              wordCount > 0 ? "bg-white text-[#0C0C0E]" : "bg-[#222226] text-[#85858E]"
            }`}
          >
            <button
              type="button"
              disabled={wordCount === 0}
              onClick={() => window.readscript.session.toggle()}
              className="h-9 pr-1.5 pl-4 text-[14px] font-semibold"
            >
              Start
            </button>
            <button
              type="button"
              aria-label="Start options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-9 w-8 items-center justify-center pr-1.5"
            >
              <ChevronDown aria-hidden size={16} strokeWidth={2.2} />
            </button>
          </div>
          {menuOpen && <StartMenu wordCount={wordCount} />}
        </div>

        <div className="h-full overflow-y-auto">
          {active && (
            <div key={active.id} className="mx-auto w-[620px] max-w-[calc(100%-64px)] pt-[104px] pb-24">
              <input
                ref={titleRef}
                aria-label="Title"
                value={active.title}
                placeholder="Untitled"
                onChange={(event) => updateScript(active.id, { title: event.target.value })}
                className="w-full bg-transparent text-[32px] leading-[1.2] font-semibold tracking-[-0.015em] text-[#F4F4F6] outline-none placeholder:text-[#9C9CA5]"
              />
              {(active.title || active.content) && (
                <input
                  key={active.folder ?? ""}
                  aria-label="Folder"
                  list="folders"
                  placeholder="Add to a folder"
                  defaultValue={active.folder}
                  // Saved when done, so the list does not jump to a new folder with every letter.
                  onBlur={(event) => {
                    const folder = folderName(event.target.value);
                    if (folder !== active.folder) updateScript(active.id, { folder });
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") event.currentTarget.blur();
                  }}
                  className="mt-2 w-full bg-transparent text-[14px] text-[#9C9CA5] outline-none placeholder:text-[#85858E] focus:text-[#F4F4F6]"
                />
              )}
              <datalist id="folders">
                {folders.map((folder) => (
                  <option key={folder} value={folder} />
                ))}
              </datalist>
              <textarea
                aria-label="Script"
                value={active.content}
                placeholder="Write, paste or drop a file"
                onChange={(event) => updateScript(active.id, { content: event.target.value })}
                className={`mt-[22px] block w-full resize-none bg-transparent text-[19px] leading-[1.7] text-[#D9D9DE] outline-none [field-sizing:content] placeholder:text-[#9C9CA5] ${
                  active.content ? "min-h-[55vh]" : ""
                }`}
              />
              {!active.content &&
                (askingForLink ? (
                  <input
                    autoFocus
                    type="url"
                    aria-label="Google Docs link"
                    placeholder="Paste the link and press Return"
                    onKeyDown={(event) => {
                      const link = event.currentTarget.value;
                      if (event.key === "Enter" && link) importScript(() => importGoogleDoc(link));
                      if (event.key === "Escape") setAskingForLink(false);
                    }}
                    onBlur={(event) => {
                      if (!event.currentTarget.value) setAskingForLink(false);
                    }}
                    className="mt-[18px] h-11 w-full border-b border-[#5C5C66] bg-transparent text-[15px] text-[#F4F4F6] outline-none placeholder:text-[#9C9CA5]"
                  />
                ) : (
                  <div className="mt-[18px] flex gap-7">
                    <button type="button" onClick={() => fileRef.current?.click()} className={LINK}>
                      Open a file
                    </button>
                    <button type="button" onClick={() => setAskingForLink(true)} className={LINK}>
                      Google Docs link
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          hidden
          accept=".pdf,.docx,.txt,.md,.rtf"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) importScript(() => importDocument(file));
          }}
        />

        {problem && (
          <p
            role="alert"
            className="absolute bottom-6 left-1/2 z-20 w-max max-w-[440px] -translate-x-1/2 rounded-[10px] bg-[#1D1D21] px-4 py-2.5 text-[14px] leading-snug text-[#F4F4F6]"
          >
            {problem}
          </p>
        )}
      </main>
    </div>
  );
}
