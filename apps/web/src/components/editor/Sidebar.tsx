"use client";

import Link from "next/link";
import { ReadScriptLogo } from "@/components/ReadScriptLogo";
import { Trash2, X } from "lucide-react";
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
          <Link href="/" className="transition-opacity hover:opacity-80">
            <ReadScriptLogo compact />
          </Link>
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/5 hover:text-white md:hidden"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mx-4 h-px bg-white/[0.06]" />

        {/* New script */}
        <div className="p-2">
          <button
            onClick={onNew}
            className="w-full rounded-lg border border-dashed border-white/[0.18] px-[7px] py-2 text-left text-sm text-[#b7b8c1] transition-colors hover:border-white/30 hover:bg-white/[0.04] hover:text-white"
          >
            New script
          </button>
        </div>

        {/* Script list */}
        <div className="flex-1 overflow-y-auto px-2 pb-2 teleprompter-scroll">
          <div className="flex flex-col gap-px">
            {scripts.map((s) => {
              const isActive = s.id === activeScriptId;
              const timeAgo = formatRelativeTime(new Date(s.updatedAt));

              return (
                <div
                  key={s.id}
                  className={`group relative cursor-pointer rounded-lg px-2 py-2.5 text-left transition-colors duration-150 ${
                    isActive
                      ? "bg-white/[0.08]"
                      : "hover:bg-white/[0.06] active:bg-white/[0.08]"
                  }`}
                  onClick={() => onLoadScript(s.id)}
                >
                  <div
                    className={`truncate text-sm font-medium leading-snug transition-colors duration-150 ${
                      isActive ? "text-white" : "text-[#b7b8c1] group-hover:text-white"
                    }`}
                  >
                    {s.title || "Untitled"}
                  </div>
                  <div className="mt-0.5 truncate text-[13px] text-[#a1a1aa]">{timeAgo}</div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(s.id);
                    }}
                    className="absolute right-1.5 top-1.5 hidden h-6 w-6 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-red-500/20 hover:text-red-400 group-hover:flex"
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}
