"use client";

import { useEffect, useRef } from "react";
import type { Settings } from "@/store";
import { X } from "lucide-react";

interface SettingsDrawerProps {
  preview: boolean;
  settings: Settings;
  updateSettings: (changes: Partial<Settings>) => void;
  open: boolean;
  onClose: () => void;
  isLightBg: boolean;
}

export default function SettingsDrawer({ open, onClose, isLightBg, settings, updateSettings, preview }: SettingsDrawerProps) {
  const { bgColor, textColor, highlightColor, countdown, flipVertical, marginX, lineHeight, fontFamily, fontWeight } = settings;

  const labelClass = isLightBg ? "text-black/70" : "text-white/70";
  const textClass = isLightBg ? "text-black/80" : "text-white/80";
  const borderClass = isLightBg ? "border-black/10" : "border-white/[0.06]";
  const bgPanel = isLightBg ? "bg-white/90" : "bg-[#0a0a0a]/95";
  const closeBtn = isLightBg
    ? "text-black/60 hover:text-black hover:bg-black/5"
    : "text-white/60 hover:text-white hover:bg-white/5";

  // The cursor moves into the drawer, and back to where it was.
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    return () => before?.focus({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-30"
      style={{ scale: `${settings.mirrorMode ? -1 : 1} ${flipVertical ? -1 : 1}` }}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-30 bg-black/40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-labelledby="settings-title"
        className={`fixed right-0 top-0 z-40 h-full w-72 max-w-[85vw] ${bgPanel} backdrop-blur-xl animate-slide-in border-l ${borderClass}`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className={`flex items-center justify-between border-b ${borderClass} px-5 py-4`}>
            <h2 id="settings-title" className={`text-sm font-semibold ${textClass}`}>Settings</h2>
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close settings"
              className={`-m-1.5 rounded-lg p-3 transition-colors ${closeBtn}`}
            >
              <X size={16} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5">
            <div className="flex flex-col gap-6">
              {/* Colours */}
              <div className="flex flex-col gap-3">
                <span className={`text-[13px] font-medium ${labelClass}`}>
                  Colours
                </span>

                <label className="flex items-center justify-between">
                  <span className={`text-sm ${textClass}`}>Background</span>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => updateSettings({ bgColor: e.target.value })}
                    className="h-7 w-10 cursor-pointer rounded-md border-0 bg-transparent"
                  />
                </label>

                <label className="flex items-center justify-between">
                  <span className={`text-sm ${textClass}`}>Text</span>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => updateSettings({ textColor: e.target.value })}
                    className="h-7 w-10 cursor-pointer rounded-md border-0 bg-transparent"
                  />
                </label>

                <label className="flex items-center justify-between">
                  <span className={`text-sm ${textClass}`}>Highlight</span>
                  <input
                    type="color"
                    value={highlightColor}
                    onChange={(e) => updateSettings({ highlightColor: e.target.value })}
                    className="h-7 w-10 cursor-pointer rounded-md border-0 bg-transparent"
                  />
                </label>
              </div>

              {/* Typography */}
              <div className="flex flex-col gap-3">
                <span className={`text-[13px] font-medium ${labelClass}`}>
                  Typography
                </span>

                {/* Typeface */}
                <div className="flex flex-col gap-1.5">
                  <span className={`text-sm ${textClass}`}>Typeface</span>
                  <div className="flex gap-1.5">
                    {([
                      ["sans", "Sans", "font-sans"],
                      ["serif", "Serif", "font-serif"],
                      ["mono", "Mono", "font-mono"],
                    ] as const).map(([value, label, fontClass]) => (
                      <button
                        key={value}
                        onClick={() => updateSettings({ fontFamily: value })}
                        className={`flex-1 rounded-lg px-2 py-1.5 text-xs transition-colors ${fontClass} ${
                          fontFamily === value
                            ? isLightBg
                              ? "bg-black/15 text-black"
                              : "bg-white/15 text-white"
                            : isLightBg
                              ? "bg-black/5 text-black/50 hover:bg-black/10"
                              : "bg-white/5 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Weight */}
                <div className="flex flex-col gap-1.5">
                  <span className={`text-sm ${textClass}`}>Weight</span>
                  <div className="flex gap-1.5">
                    {([
                      [300, "Light"],
                      [400, "Regular"],
                      [600, "Semi"],
                      [700, "Bold"],
                    ] as const).map(([value, label]) => (
                      <button
                        key={value}
                        onClick={() => updateSettings({ fontWeight: value })}
                        className={`flex-1 rounded-lg px-1 py-1.5 text-xs transition-colors ${
                          fontWeight === value
                            ? isLightBg
                              ? "bg-black/15 text-black"
                              : "bg-white/15 text-white"
                            : isLightBg
                              ? "bg-black/5 text-black/50 hover:bg-black/10"
                              : "bg-white/5 text-white/70 hover:bg-white/10"
                        }`}
                        style={{ fontWeight: value }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Line height */}
                <label className="flex flex-col gap-1.5">
                  <span className="flex items-center justify-between">
                    <span className={`text-sm ${textClass}`}>Line height</span>
                    <span className={`text-[13px] tabular-nums ${labelClass}`}>{lineHeight}</span>
                  </span>
                  <input
                    type="range"
                    min={1.0}
                    max={2.5}
                    step={0.1}
                    value={lineHeight}
                    onChange={(e) => updateSettings({ lineHeight: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                </label>

                {/* Margins */}
                <label className="flex flex-col gap-1.5">
                  <span className="flex items-center justify-between">
                    <span className={`text-sm ${textClass}`}>Margins</span>
                    <span className={`text-[13px] tabular-nums ${labelClass}`}>{marginX}%</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    value={marginX}
                    onChange={(e) => updateSettings({ marginX: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                </label>
              </div>

              {/* Behaviour */}
              <div className="flex flex-col gap-3">
                <span className={`text-[13px] font-medium ${labelClass}`}>
                  Behaviour
                </span>

                <div className="flex items-center justify-between" hidden={preview}>
                  <span className={`text-sm ${textClass}`}>Countdown</span>
                  <button
                    role="switch"
                    aria-checked={countdown}
                    aria-label="Countdown"
                    onClick={() => updateSettings({ countdown: !countdown })}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      countdown
                        ? "bg-white/90"
                        : isLightBg
                          ? "bg-black/15"
                          : "bg-white/15"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 h-5 w-5 rounded-full transition-[left,background-color] duration-150 ${
                        countdown
                          ? "left-[22px] bg-black"
                          : isLightBg
                            ? "left-0.5 bg-black/40"
                            : "left-0.5 bg-white/60"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className={`text-sm ${textClass}`}>Upside down</span>
                  <button
                    role="switch"
                    aria-checked={flipVertical}
                    aria-label="Upside down"
                    onClick={() => updateSettings({ flipVertical: !flipVertical })}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      flipVertical
                        ? "bg-white/90"
                        : isLightBg
                          ? "bg-black/15"
                          : "bg-white/15"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 h-5 w-5 rounded-full transition-[left,background-color] duration-150 ${
                        flipVertical
                          ? "left-[22px] bg-black"
                          : isLightBg
                            ? "left-0.5 bg-black/40"
                            : "left-0.5 bg-white/60"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Keyboard shortcuts, of no use on a touch screen */}
              <div className="flex flex-col gap-3 pointer-coarse:hidden">
                <span className={`text-[13px] font-medium ${labelClass}`}>
                  Shortcuts
                </span>
                <div className={`flex flex-col gap-1.5 text-[13px] ${labelClass}`}>
                  {[
                    ["Space", "Play / Pause"],
                    ["↑ / ↓", "Line up / down"],
                    ["← / →", "Speed"],
                    ["+ / −", "Text size"],
                    ["M", "Mirror"],
                    ["R", "Upside down"],
                    ["A", "Alignment"],
                    ["F", "Full screen"],
                    ...(preview ? [] : [["S", "Sections"], ["Esc", "Exit"]]),
                  ].map(([key, desc]) => (
                    <div key={key} className="flex items-center justify-between">
                      <kbd className={`rounded border px-1.5 py-0.5 font-mono text-xs ${borderClass}`}>
                        {key}
                      </kbd>
                      <span>{desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
