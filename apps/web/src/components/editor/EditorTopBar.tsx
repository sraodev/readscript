"use client";

import Link from "next/link";
import { MAIN_BUTTON } from "@/components/landing/parts";
import { ReadScriptLogo } from "@/components/ReadScriptLogo";
import { Download, PanelLeftClose, PanelLeftOpen, Hash, ListOrdered, Eraser } from "lucide-react";

interface EditorTopBarProps {
  sidebarChoice: boolean | null;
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

export function EditorTopBar({ sidebarChoice, sidebarOpen, hasContent, wordCount, readMins, onToggleSidebar, onInsertHeading, onNumberLines, onClearAll, onExport, onStart }: EditorTopBarProps) {
  return (
    <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2 sm:px-5">
      {/* Left: sidebar toggle + logo */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/[0.05] hover:text-white"
          title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>

        {/* The sidebar has the logo too. Until it is opened or closed, CSS shows the one that fits the screen. */}
        {!sidebarChoice && (
          <Link href="/" className={`pl-0.5 transition-opacity hover:opacity-80 ${sidebarChoice === null ? "md:hidden" : ""}`}>
            <ReadScriptLogo compact />
          </Link>
        )}

        {/* Format buttons */}
        {hasContent && (
          <>
            <div className="mx-1.5 h-4 w-px bg-white/[0.06] hidden sm:block" />
            <div className="hidden items-center gap-0.5 sm:flex">
              <button onClick={onInsertHeading} className="rounded-md p-1.5 text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white" title="Insert heading">
                <Hash size={16} />
              </button>
              <button onClick={onNumberLines} className="rounded-md p-1.5 text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white" title="Number lines">
                <ListOrdered size={16} />
              </button>
              <button onClick={onClearAll} className="rounded-md p-1.5 text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white" title="Clear all">
                <Eraser size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Right: stats + export + start */}
      <div className="flex items-center gap-2 sm:gap-3">
        {hasContent && (
          <div className="flex items-center gap-3">
            <span className="hidden text-[13px] text-[#a1a1aa] sm:block">{wordCount} words</span>
            <span className="hidden text-[13px] text-[#a1a1aa] sm:block">About {readMins} min</span>
            <button onClick={onExport} className="flex items-center gap-1 rounded-md p-1.5 text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white" title="Export as .txt">
              <Download size={16} />
            </button>
          </div>
        )}
        <button
          onClick={onStart}
          disabled={!hasContent}
          className={`${MAIN_BUTTON} disabled:cursor-not-allowed disabled:bg-white disabled:opacity-50`}
        >
          Start
        </button>
      </div>
    </div>
  );
}
