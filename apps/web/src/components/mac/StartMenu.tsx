"use client";

import { Check } from "lucide-react";
import type { Mode } from "@/lib/mac/bridge";
import { finishSeconds, wpmToFinishIn } from "@/lib/mac/pace";
import { setSettings, useSettings } from "@/lib/mac/settings";
import { formatTime } from "@/lib/teleprompter-utils";

const MODES: { mode: Mode; label: string }[] = [
  { mode: "island", label: "Island" },
  { mode: "full", label: "Full screen" },
  { mode: "glass", label: "Glass teleprompter" },
];

interface ItemProps {
  role: "menuitemradio" | "menuitemcheckbox";
  label: string;
  on: boolean;
  onClick(): void;
}

function Item({ role, label, on, onClick }: ItemProps) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={on}
      onClick={onClick}
      className={`flex h-10 w-full items-center gap-2.5 rounded-lg pl-3 text-left text-[15px] hover:bg-white/[0.06] ${
        on ? "font-medium text-[#F4F4F6]" : "text-[#C6C6CD]"
      }`}
    >
      <span className="w-4 flex-none">{on && <Check aria-hidden size={16} strokeWidth={2.4} />}</span>
      {label}
    </button>
  );
}

/** Where the script shows and how it is paced. `wordCount` is the current script's. */
export function StartMenu({ wordCount }: { wordCount: number }) {
  const settings = useSettings();
  const finish = wordCount > 0 ? finishSeconds(wordCount, settings.wpm) : 0;
  const step = finish >= 120 ? 15 : 5;
  const finishIn = (seconds: number) => setSettings({ wpm: wpmToFinishIn(wordCount, seconds) });
  const stepButton = "h-9 w-8 text-[18px] text-[#F4F4F6] disabled:text-[#85858E]";

  return (
    <div
      role="menu"
      aria-label="Start options"
      className="absolute top-[58px] right-4 z-20 w-[272px] rounded-[14px] bg-[#1D1D21] p-2 shadow-[0_16px_40px_rgba(0,0,0,0.4)] [-webkit-app-region:no-drag]"
    >
      {MODES.map(({ mode, label }) => (
        <Item
          key={mode}
          role="menuitemradio"
          label={label}
          on={settings.mode === mode}
          onClick={() => setSettings({ mode })}
        />
      ))}
      <div className="mx-3 my-2 h-px bg-white/10" />
      <Item
        role="menuitemcheckbox"
        label="Follow my voice"
        on={settings.voice}
        onClick={() => setSettings({ voice: !settings.voice })}
      />
      <Item
        role="menuitemcheckbox"
        label="Record video"
        on={settings.record}
        onClick={() => setSettings({ record: !settings.record })}
      />
      <div className="flex h-10 items-center pr-1.5 pl-[38px] text-[15px] text-[#C6C6CD]">
        <span className="flex-1">Finish in</span>
        <button
          type="button"
          aria-label="Shorter"
          disabled={wordCount === 0}
          onClick={() => finishIn(Math.max(5, finish - step))}
          className={stepButton}
        >
          −
        </button>
        <span className="tabular-nums">{formatTime(finish)}</span>
        <button
          type="button"
          aria-label="Longer"
          disabled={wordCount === 0}
          onClick={() => finishIn(finish + step)}
          className={stepButton}
        >
          +
        </button>
      </div>
    </div>
  );
}
