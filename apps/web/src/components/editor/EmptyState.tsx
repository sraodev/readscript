"use client";

const CARD = "rounded-xl border border-white/[0.14] bg-white/[0.04] p-4 text-left transition-[background-color,scale] duration-150 hover:bg-white/[0.08] active:scale-[0.98] aria-expanded:border-white/40 aria-expanded:bg-white/10 disabled:opacity-50";
const SMALL_BUTTON = "shrink-0 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15 disabled:opacity-50";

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
    <div className="mt-8">
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button onClick={onFileClick} disabled={importing} className={CARD}>
          <div className="text-[15px] font-semibold text-white">{importing && !showGoogleDocs ? "Importing…" : "Upload file"}</div>
          <div className="mt-0.5 text-[13px] text-[#a1a1aa]">PDF, DOCX, TXT, MD</div>
        </button>

        <button onClick={onToggleGoogleDocs} disabled={importing} aria-expanded={showGoogleDocs} className={CARD}>
          <div className="text-[15px] font-semibold text-white">Google Docs</div>
          <div className="mt-0.5 text-[13px] text-[#a1a1aa]">Import from shared link</div>
        </button>

        <button onClick={onFocusTextarea} className={CARD}>
          <div className="text-[15px] font-semibold text-white">Paste</div>
          <div className="mt-0.5 text-[13px] text-[#a1a1aa]">From Docs or Notion</div>
        </button>
      </div>

      {showGoogleDocs && (
        <div className="mb-4 animate-fade-in">
          <div className="flex gap-2">
            <input
              type="url"
              value={docUrl}
              onChange={(e) => onDocUrlChange(e.target.value)}
              aria-label="Google Docs link"
              placeholder="https://docs.google.com/document/d/..."
              className="min-w-0 flex-1 rounded-lg border border-white/[0.14] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder-[#8e8e98] outline-none transition-colors focus:border-white/30 focus:bg-white/[0.05]"
              onKeyDown={(e) => { if (e.key === "Enter") onGoogleDocsImport(); }}
              autoFocus
            />
            <button onClick={onGoogleDocsImport} disabled={!docUrl.trim() || importing} className={`${SMALL_BUTTON} min-w-28`}>
              {importing ? "Importing…" : "Import"}
            </button>
          </div>
          {urlError && <p className="mt-2 text-sm text-red-400">{urlError}</p>}
          <p className="mt-2 text-[13px] text-[#a1a1aa]">
            Document must be shared publicly (Anyone with the link &rarr; Viewer)
          </p>
        </div>
      )}

      <div className="mb-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        {/* A touch screen has nothing to drag from. */}
        <p className="text-sm text-[#b7b8c1] pointer-coarse:hidden">You can also drop a file anywhere on this page</p>
        {onLoadSample && (
          <button onClick={onLoadSample} className={SMALL_BUTTON}>
            Try a sample script
          </button>
        )}
      </div>
    </div>
  );
}
