"use client";

import Link from "next/link";
import { ReadScriptLogo } from "@/components/ReadScriptLogo";
import { Trash2, X } from "lucide-react";
import type { Script } from "@/store";
import { formatRelativeTime } from "@/lib/format-time";

interface SidebarProps {
  scripts: Script[];
  activeScriptId: string | null;
  /** What the reader chose. Null until then: CSS shows it where there is room, also before the code has loaded. */
  choice: boolean | null;
  open: boolean;
  onClose: () => void;
  onLoadScript: (id: string) => void;
  onNew: () => void;
  onDelete: (script: Script) => void;
}

export function Sidebar({ scripts, activeScriptId, choice, open, onClose, onLoadScript, onNew, onDelete }: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {choice && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        inert={!open}
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-white/[0.04] bg-[#0a0a0a] transition-transform duration-300 motion-reduce:transition-none md:relative md:z-auto md:translate-x-0 md:bg-white/[0.015] ${
          choice ? "translate-x-0" : "-translate-x-full"
        } ${choice === false ? "md:w-0 md:overflow-hidden md:border-r-0" : ""}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/" className="transition-opacity hover:opacity-80">
            <ReadScriptLogo compact />
          </Link>
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="-m-1.5 rounded-lg p-3 text-white/60 transition-colors hover:bg-white/5 hover:text-white md:hidden"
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
        <ul className="flex flex-1 flex-col gap-px overflow-y-auto px-2 pb-2 teleprompter-scroll">
          {scripts.map((s) => {
            const isActive = s.id === activeScriptId;
            const name = s.title || "Untitled";

            return (
              <li key={s.id} className="group relative">
                <button
                  onClick={() => onLoadScript(s.id)}
                  aria-current={isActive || undefined}
                  className={`block w-full cursor-pointer rounded-lg py-2.5 pr-12 pl-2 text-left transition-colors duration-150 ${
                    isActive
                      ? "bg-white/[0.08]"
                      : "group-hover:bg-white/[0.06] active:bg-white/[0.08]"
                  }`}
                >
                  <span
                    className={`block truncate text-sm font-medium leading-snug transition-colors duration-150 ${
                      isActive ? "text-white" : "text-[#b7b8c1] group-hover:text-white"
                    }`}
                  >
                    {name}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-[#a1a1aa]">{formatRelativeTime(new Date(s.updatedAt))}</span>
                </button>
                {/* Waits for the mouse or the keyboard. A touch screen has neither, so there it always shows. */}
                <button
                  onClick={() => onDelete(s)}
                  aria-label={`Delete ${name}`}
                  title="Delete"
                  className="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-white/60 opacity-0 transition-colors group-hover:opacity-100 hover:bg-red-500/20 hover:text-red-400 focus-visible:opacity-100 pointer-coarse:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </>
  );
}
