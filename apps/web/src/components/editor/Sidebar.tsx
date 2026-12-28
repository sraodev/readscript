"use client";

import Link from "next/link";
import { Plus, FileText, Trash2, X } from "lucide-react";
import type { Script } from "@/store";
import { formatRelativeTime } from "@/lib/format-time";

interface SidebarProps {
  scripts: Script[];
  activeScriptId: string | null;
  sidebarOpen: boolean;
  onClose: () => void;
  onLoadScript: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export function Sidebar({ scripts, activeScriptId, sidebarOpen, onClose, onLoadScript, onNew, onDelete }: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-white/[0.04] bg-[#0a0a0a] transition-transform duration-300 md:relative md:z-auto md:translate-x-0 md:bg-white/[0.015] ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full md:w-0 md:overflow-hidden md:border-r-0"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-white/15 to-white/5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="5" width="12" height="2" rx="1" fill="white" opacity="0.9" />
                <rect x="4" y="10" width="16" height="2" rx="1" fill="white" />
                <rect x="4" y="15" width="10" height="2" rx="1" fill="white" opacity="0.4" />
                <path d="M17 14L22 18L17 22" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-bold tracking-tight leading-tight">
                Read<span className="text-white/50">Script</span>
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/20">
                Teleprompter
              </div>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/30 transition-colors hover:bg-white/5 hover:text-white/60 md:hidden"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mx-4 h-px bg-white/[0.06]" />

        {/* New script */}
        <div className="px-2.5 pt-2.5 pb-1.5">
          <button
            onClick={onNew}
            className="flex w-full items-center gap-2 rounded-lg border border-dashed border-white/[0.08] px-3 py-2 text-[12px] text-white/40 transition-all hover:border-white/15 hover:bg-white/[0.04] hover:text-white/60"
          >
            <Plus size={13} />
            New script
          </button>
        </div>

        {/* Script list */}
        <div className="flex-1 overflow-y-auto px-2.5 pb-2.5 teleprompter-scroll">
          <div className="flex flex-col gap-px">
            {scripts.map((s) => {
              const isActive = s.id === activeScriptId;
              const timeAgo = formatRelativeTime(new Date(s.updatedAt));

              return (
                <div
                  key={s.id}
                  className={`group relative cursor-pointer rounded-lg px-3 py-2.5 text-left transition-all duration-150 ${
                    isActive
                      ? "bg-white/[0.08] shadow-sm shadow-white/[0.02]"
                      : "hover:bg-white/[0.06] active:bg-white/[0.08]"
                  }`}
                  onClick={() => onLoadScript(s.id)}
                >
                  <div className="flex items-start gap-2.5">
                    <FileText
                      size={14}
                      className={`mt-0.5 shrink-0 transition-colors duration-150 ${isActive ? "text-white/50" : "text-white/15 group-hover:text-white/30"}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate text-[13px] font-medium leading-snug transition-colors duration-150 ${
                          isActive ? "text-white/90" : "text-white/50 group-hover:text-white/75"
                        }`}
                      >
                        {s.title || "Untitled"}
                      </div>
                      <div className={`mt-0.5 truncate text-[11px] transition-colors duration-150 ${isActive ? "text-white/25" : "text-white/15 group-hover:text-white/25"}`}>
                        {timeAgo}
                        {s.content.length > 0 &&
                          ` · ${s.content.trim().split(/\s+/).length} words`}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(s.id);
                    }}
                    className="absolute right-1.5 top-1.5 hidden h-6 w-6 items-center justify-center rounded-md text-white/30 transition-colors hover:bg-red-500/20 hover:text-red-400 group-hover:flex"
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-white/[0.06] px-4 py-2.5">
          <div className="flex items-center gap-2 text-[10px] text-white/15">
            <kbd className="rounded border border-white/[0.06] px-1 py-0.5 font-mono text-[9px]">
              Space
            </kbd>
            <span>play</span>
            <kbd className="rounded border border-white/[0.06] px-1 py-0.5 font-mono text-[9px]">
              Esc
            </kbd>
            <span>exit</span>
          </div>
        </div>
      </aside>
    </>
  );
}
