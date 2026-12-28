"use client";

import Link from "next/link";
import { ReadScriptLogo } from "@/components/ReadScriptLogo";
import { Play, Type, Clock, Download, PanelLeftClose, PanelLeftOpen, Hash, ListOrdered, Eraser } from "lucide-react";

interface EditorTopBarProps {
  sidebarOpen: boolean;
  hasContent: boolean;
  wordCount: number;
  readMins: number;
  onToggleSidebar: () => void;
  onInsertHeading: () => void;
  onNumberLines: () => void;
  onClearAll: () => void;
  onExport: () => void;
  onStart: () => void;
}

export function EditorTopBar({ sidebarOpen, hasContent, wordCount, readMins, onToggleSidebar, onInsertHeading, onNumberLines, onClearAll, onExport, onStart }: EditorTopBarProps) {
  return (
    <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2 sm:px-5">
      {/* Left: sidebar toggle + logo */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-white/30 transition-colors hover:bg-white/[0.05] hover:text-white/60"
          title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>

        {!sidebarOpen && (
          <Link href="/" className="pl-0.5 animate-fade-in transition-opacity hover:opacity-80">
            <ReadScriptLogo compact />
          </Link>
        )}

        {/* Format buttons */}
        {hasContent && (
          <>
            <div className="mx-1.5 h-4 w-px bg-white/[0.06] hidden sm:block" />
            <div className="hidden items-center gap-0.5 sm:flex">
              <button onClick={onInsertHeading} className="rounded-md p-1.5 text-white/25 transition-colors hover:bg-white/[0.06] hover:text-white/50" title="Insert heading">
                <Hash size={14} />
              </button>
              <button onClick={onNumberLines} className="rounded-md p-1.5 text-white/25 transition-colors hover:bg-white/[0.06] hover:text-white/50" title="Number lines">
                <ListOrdered size={14} />
              </button>
              <button onClick={onClearAll} className="rounded-md p-1.5 text-white/25 transition-colors hover:bg-white/[0.06] hover:text-white/50" title="Clear all">
                <Eraser size={14} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Right: stats + export + start */}
      <div className="flex items-center gap-2 sm:gap-3">
        {hasContent && (
          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 text-[11px] text-white/25 sm:flex">
              <Type size={11} />
              {wordCount} words
            </span>
            <span className="hidden text-white/10 sm:inline">&middot;</span>
            <span className="hidden items-center gap-1.5 text-[11px] text-white/25 sm:flex">
              <Clock size={11} />~{readMins}m
            </span>
            <button onClick={onExport} className="flex items-center gap-1 rounded-md p-1.5 text-white/25 transition-colors hover:bg-white/[0.06] hover:text-white/50" title="Export as .txt">
              <Download size={13} />
            </button>
          </div>
        )}
        <button
          onClick={onStart}
          disabled={!hasContent}
          className="btn-start group flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-[13px] font-semibold text-black disabled:cursor-not-allowed disabled:opacity-20 sm:px-6"
        >
          <Play size={14} fill="currentColor" className="transition-transform duration-200 group-hover:scale-110 group-active:scale-95" />
          <span className="hidden sm:inline">Start</span>
        </button>
      </div>
    </div>
  );
}
