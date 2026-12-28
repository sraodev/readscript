"use client";

import { Upload, Link, Clipboard, Loader2, ArrowRight, Keyboard, Zap } from "lucide-react";

interface EmptyStateProps {
  importing: boolean;
  showGoogleDocs: boolean;
  docUrl: string;
  urlError: string;
  onFileClick: () => void;
  onToggleGoogleDocs: () => void;
  onDocUrlChange: (url: string) => void;
  onGoogleDocsImport: () => void;
  onFocusTextarea: () => void;
  onLoadSample?: () => void;
}

export function EmptyState({ importing, showGoogleDocs, docUrl, urlError, onFileClick, onToggleGoogleDocs, onDocUrlChange, onGoogleDocsImport, onFocusTextarea, onLoadSample }: EmptyStateProps) {
  return (
    <div className="animate-fade-in">
      <p className="mb-10 text-[14px] leading-relaxed text-white/25 sm:text-[15px]">
        Write, paste, or import your script to get started.
      </p>

      {/* Step 1 · Import */}
      <div className="mb-5 flex items-center gap-4">
        <div className="h-px flex-1 bg-white/[0.06]" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/20">
          1 · Import
        </span>
        <div className="h-px flex-1 bg-white/[0.06]" />
      </div>

      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* Upload file */}
        <button
          onClick={onFileClick}
          disabled={importing}
          className="group relative flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-4 text-left transition-all duration-200 hover:border-purple-500/20 hover:bg-purple-500/[0.04] hover:shadow-[0_0_30px_rgba(168,85,247,0.06)] active:scale-[0.98] disabled:opacity-50 sm:flex-col sm:items-center sm:gap-3 sm:py-6 sm:text-center"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] transition-all group-hover:bg-purple-500/[0.12] group-hover:shadow-[0_0_16px_rgba(168,85,247,0.1)]">
            {importing ? (
              <Loader2 size={20} className="animate-spin text-white/50" />
            ) : (
              <Upload size={20} className="text-white/50 transition-colors group-hover:text-purple-300/80" />
            )}
          </div>
          <div className="min-w-0 flex-1 sm:flex-initial">
            <div className="text-[13px] font-semibold text-white/60 transition-colors group-hover:text-white/80">Upload file</div>
            <div className="mt-0.5 text-[11px] text-white/20">PDF, DOCX, TXT, MD</div>
          </div>
          <ArrowRight size={14} className="shrink-0 text-white/10 transition-colors group-hover:text-white/30 sm:hidden" />
        </button>

        {/* Google Docs */}
        <button
          onClick={onToggleGoogleDocs}
          disabled={importing}
          className={`group relative flex items-center gap-4 rounded-xl border px-4 py-4 text-left transition-all duration-200 active:scale-[0.98] disabled:opacity-50 sm:flex-col sm:items-center sm:gap-3 sm:py-6 sm:text-center ${
            showGoogleDocs
              ? "border-sky-500/20 bg-sky-500/[0.06]"
              : "border-white/[0.06] bg-white/[0.02] hover:border-sky-500/20 hover:bg-sky-500/[0.04] hover:shadow-[0_0_30px_rgba(56,189,248,0.06)]"
          }`}
        >
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all ${
            showGoogleDocs ? "bg-sky-500/[0.12] shadow-[0_0_16px_rgba(56,189,248,0.1)]" : "bg-white/[0.06] group-hover:bg-sky-500/[0.12] group-hover:shadow-[0_0_16px_rgba(56,189,248,0.1)]"
          }`}>
            <Link size={20} className={`transition-colors ${showGoogleDocs ? "text-sky-300/80" : "text-white/50 group-hover:text-sky-300/80"}`} />
          </div>
          <div className="min-w-0 flex-1 sm:flex-initial">
            <div className={`text-[13px] font-semibold transition-colors ${showGoogleDocs ? "text-white/80" : "text-white/60 group-hover:text-white/80"}`}>Google Docs</div>
            <div className="mt-0.5 text-[11px] text-white/20">Import from shared link</div>
          </div>
          <ArrowRight size={14} className="shrink-0 text-white/10 transition-colors group-hover:text-white/30 sm:hidden" />
        </button>

        {/* Paste */}
        <button
          onClick={onFocusTextarea}
          className="group relative flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-4 text-left transition-all duration-200 hover:border-green-500/20 hover:bg-green-500/[0.04] hover:shadow-[0_0_30px_rgba(34,197,94,0.06)] active:scale-[0.98] sm:flex-col sm:items-center sm:gap-3 sm:py-6 sm:text-center"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] transition-all group-hover:bg-green-500/[0.12] group-hover:shadow-[0_0_16px_rgba(34,197,94,0.1)]">
            <Clipboard size={20} className="text-white/50 transition-colors group-hover:text-green-300/80" />
          </div>
          <div className="min-w-0 flex-1 sm:flex-initial">
            <div className="text-[13px] font-semibold text-white/60 transition-colors group-hover:text-white/80">Paste</div>
            <div className="mt-0.5 text-[11px] text-white/20">⌘V from Docs or Notion</div>
          </div>
          <ArrowRight size={14} className="shrink-0 text-white/10 transition-colors group-hover:text-white/30 sm:hidden" />
        </button>
      </div>

      {/* Google Docs URL input */}
      {showGoogleDocs && (
        <div className="-mt-5 mb-8 animate-fade-in rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
          <div className="flex gap-2">
            <input
              type="url"
              value={docUrl}
              onChange={(e) => onDocUrlChange(e.target.value)}
              placeholder="https://docs.google.com/document/d/..."
              className="flex-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white/80 placeholder-white/20 outline-none transition-colors focus:border-white/20 focus:bg-white/[0.05]"
              onKeyDown={(e) => { if (e.key === "Enter") onGoogleDocsImport(); }}
              autoFocus
            />
            <button
              onClick={onGoogleDocsImport}
              disabled={!docUrl.trim() || importing}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2.5 text-xs font-medium text-white/60 transition-all hover:bg-white/15 hover:text-white disabled:opacity-30"
            >
              {importing ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <>Import <ArrowRight size={12} /></>
              )}
            </button>
          </div>
          {urlError && <p className="mt-2 text-xs text-red-400/80">{urlError}</p>}
          <p className="mt-2.5 text-[11px] text-white/20">
            Document must be shared publicly (Anyone with the link &rarr; Viewer)
          </p>
        </div>
      )}

      {/* Drop zone hint */}
      <div className="mb-8 flex items-center gap-3 rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3">
        <Upload size={14} className="shrink-0 text-white/20" />
        <span className="text-[12px] text-white/25">
          You can also drag &amp; drop files anywhere on this page
        </span>
      </div>

      {/* Step 2 · Write */}
      <div className="mb-5 flex items-center gap-4">
        <div className="h-px flex-1 bg-white/[0.06]" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/20">
          2 · Write
        </span>
        <div className="h-px flex-1 bg-white/[0.06]" />
      </div>

      {/* Sample script + shortcut hints — fills the void */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:gap-3">
        {onLoadSample && (
          <button
            onClick={onLoadSample}
            className="group flex items-center gap-3 rounded-xl border border-dashed border-white/[0.08] bg-white/[0.015] px-4 py-3 text-left transition-all hover:border-purple-500/20 hover:bg-purple-500/[0.03] sm:flex-1"
          >
            <Zap size={16} className="shrink-0 text-white/25 transition-colors group-hover:text-purple-300/60" />
            <div>
              <div className="text-[12px] font-semibold text-white/45 transition-colors group-hover:text-white/65">Try a sample script</div>
              <div className="text-[10px] text-white/20">See how ReadScript works with a demo speech</div>
            </div>
          </button>
        )}
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.04] bg-white/[0.015] px-4 py-3 sm:flex-1">
          <Keyboard size={16} className="shrink-0 text-white/20" />
          <div>
            <div className="text-[12px] font-semibold text-white/35">Quick shortcuts</div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-white/20">
              <span><kbd className="rounded border border-white/[0.08] bg-white/[0.04] px-1 py-0.5 font-mono text-[9px] text-white/35">Space</kbd> play</span>
              <span><kbd className="rounded border border-white/[0.08] bg-white/[0.04] px-1 py-0.5 font-mono text-[9px] text-white/35">F</kbd> fullscreen</span>
              <span><kbd className="rounded border border-white/[0.08] bg-white/[0.04] px-1 py-0.5 font-mono text-[9px] text-white/35">M</kbd> mirror</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
