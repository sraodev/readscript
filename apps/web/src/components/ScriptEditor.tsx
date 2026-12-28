"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { useAppStore } from "@/store";
import type { Script } from "@/store";
import { htmlToCleanText, importDocument, importGoogleDoc } from "@/lib/document-importer";
import { Sidebar } from "@/components/editor/Sidebar";
import { EditorTopBar } from "@/components/editor/EditorTopBar";
import { EmptyState } from "@/components/editor/EmptyState";
import { DropOverlay } from "@/components/editor/DropOverlay";

const WIDE_SCREEN = "(min-width: 768px)";

function watchScreenWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE_SCREEN);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function confirmDelete(title: string) {
  return window.confirm(`Delete "${title || "Untitled"}"? You can't undo this.`);
}

interface ScriptEditorProps {
  onStart: () => void;
}

export default function ScriptEditor({ onStart }: ScriptEditorProps) {
  const { scripts, activeScriptId, editActiveScript, importScript, setActiveScript, deleteScript } = useAppStore();
  const { title, content } = scripts.find((s) => s.id === activeScriptId) ?? { title: "", content: "" };

  // The sidebar starts open where there is room for it, until the reader opens or closes it.
  const isWide = useSyncExternalStore(watchScreenWidth, () => window.matchMedia(WIDE_SCREEN).matches, () => true);
  const [sidebarChoice, setSidebarOpen] = useState<boolean | null>(null);
  const sidebarOpen = sidebarChoice ?? isWide;

  const [exiting, setExiting] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showGoogleDocs, setShowGoogleDocs] = useState(false);
  const [docUrl, setDocUrl] = useState("");
  const [urlError, setUrlError] = useState("");

  const handleStart = () => {
    if (!content.trim() || exiting) return;
    setExiting(true);
    setTimeout(() => onStart(), 250);
  };

  const loadScript = (id: string) => {
    setActiveScript(id);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const handleNew = () => {
    setActiveScript(null);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const html = e.clipboardData.getData("text/html");
      const plain = e.clipboardData.getData("text/plain");
      if (html && html.length > plain.length * 1.5 && html.includes("<")) {
        e.preventDefault();
        const cleaned = htmlToCleanText(html);
        const textarea = e.currentTarget;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        editActiveScript({ content: content.slice(0, start) + cleaned + content.slice(end) });
      }
    },
    [content, editActiveScript]
  );

  const handleExport = () => {
    if (!content.trim()) return;
    const filename = `${(title || "script").replace(/[^a-zA-Z0-9-_ ]/g, "")}.txt`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = useCallback(async (file: File) => {
    setImporting(true);
    try {
      const result = await importDocument(file);
      importScript(result.title, result.content);
    } catch (err) {
      alert(`Import failed: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setImporting(false);
    }
  }, [importScript]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // So that choosing the same file again counts as a change.
    e.target.value = "";
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = (e: React.DragEvent) => { if (e.currentTarget.contains(e.relatedTarget as Node)) return; setDragOver(false); };
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setDragOver(false); const file = e.dataTransfer.files?.[0]; if (file) handleFile(file); };

  const handleGoogleDocsImport = async () => {
    if (!docUrl.trim()) return;
    setUrlError("");
    setImporting(true);
    try {
      const result = await importGoogleDoc(docUrl.trim());
      importScript(result.title, result.content);
      setDocUrl("");
      setShowGoogleDocs(false);
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImporting(false);
    }
  };

  const insertHeading = () => {
    const ta = document.querySelector<HTMLTextAreaElement>("textarea");
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const prefix = "# ";
    editActiveScript({ content: content.slice(0, start) + prefix + content.slice(start) });
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(start + prefix.length, end + prefix.length); });
  };

  const numberLines = () => {
    const lines = content.split("\n");
    const numbered = lines.map((l, i) => (l.trim() ? `${i + 1}. ${l}` : l)).join("\n");
    editActiveScript({ content: numbered });
  };

  const clearAll = () => {
    if (confirmDelete(title)) editActiveScript({ title: "", content: "" });
  };

  const handleDelete = (script: Script) => {
    if (confirmDelete(script.title)) deleteScript(script.id);
  };

  const loadSample = () => {
    importScript("Welcome speech", `Good evening, everyone. Thank you for being here tonight.

I want to talk about what happens before you speak. There are hours of rehearsal, index cards you never use, and a laptop balanced on a stack of books.

Tonight I am reading from ReadScript, a free teleprompter that runs in your browser.

You can open a PDF, a Word file or a Google Docs link in it, and it cleans up the leftover formatting.

Long lines end at sentences and clauses, where you would take a breath.

The script scrolls at the speed you set. You can change the speed while you read, and pause when you need to.

If you read from teleprompter glass, mirror the text and it reads the right way round in the reflection.

There is no account to make, and your script stays in this browser.

Now it is your turn. Start a new script and write your own words.`);
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readMins = wordCount > 0 ? Math.max(1, Math.round(wordCount / 150)) : 0;
  const hasContent = content.trim().length > 0;

  return (
    <div
      className={`flex h-[100dvh] bg-black ${exiting ? "animate-mode-exit" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md" onChange={handleFileChange} className="hidden" />

      {dragOver && <DropOverlay />}

      <Sidebar
        scripts={scripts}
        activeScriptId={activeScriptId}
        choice={sidebarChoice}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLoadScript={loadScript}
        onNew={handleNew}
        onDelete={handleDelete}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <h1 className="sr-only">ReadScript web app</h1>
        <EditorTopBar
          sidebarChoice={sidebarChoice}
          sidebarOpen={sidebarOpen}
          hasContent={hasContent}
          wordCount={wordCount}
          readMins={readMins}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onInsertHeading={insertHeading}
          onNumberLines={numberLines}
          onClearAll={clearAll}
          onExport={handleExport}
          onStart={handleStart}
        />

        <div className="flex-1 overflow-y-auto editor-scroll">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8 sm:py-10 md:px-12 md:py-14 lg:px-14 lg:py-16">
            <input
              type="text"
              value={title}
              onChange={(e) => editActiveScript({ title: e.target.value })}
              aria-label="Title"
              placeholder="Untitled script"
              className="mb-4 w-full bg-transparent text-2xl font-semibold tracking-tight text-white placeholder-[#8e8e98] outline-none sm:mb-5 sm:text-3xl md:text-4xl lg:text-5xl"
            />

            {!hasContent && (
              <EmptyState
                importing={importing}
                showGoogleDocs={showGoogleDocs}
                docUrl={docUrl}
                urlError={urlError}
                onFileClick={() => fileRef.current?.click()}
                onToggleGoogleDocs={() => { setShowGoogleDocs(!showGoogleDocs); setUrlError(""); }}
                onDocUrlChange={(url) => { setDocUrl(url); setUrlError(""); }}
                onGoogleDocsImport={handleGoogleDocsImport}
                onFocusTextarea={() => document.querySelector<HTMLTextAreaElement>("textarea")?.focus()}
                onLoadSample={loadSample}
              />
            )}

            <textarea
              value={content}
              onChange={(e) => editActiveScript({ content: e.target.value })}
              onPaste={handlePaste}
              aria-label="Script"
              placeholder={hasContent ? "" : "Begin your script here..."}
              className="field-sizing-content min-h-[45vh] w-full resize-none bg-transparent text-[15px] leading-[1.9] text-white/90 placeholder-[#8e8e98] outline-none sm:min-h-[50vh] sm:text-[17px] md:text-[18px] md:leading-[2]"
              autoFocus={hasContent}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
