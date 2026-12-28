"use client";

import type { TextAlign } from "@/store";
import {
  Play,
  Pause,
  RotateCcw,
  LogOut,
  Maximize,
  Minimize,
  FlipHorizontal,
  FlipVertical,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ChevronLeft,
  ChevronRight,
  Settings,
  List,
} from "lucide-react";

interface ThemeClasses {
  ctrlBg: string;
  ctrlText: string;
  ctrlHover: string;
  ctrlDivider: string;
  ctrlActive: string;
}

export interface ControlsBarProps {
  visible: boolean;
  isPlaying: boolean;
  isFinished: boolean;
  scrollSpeed: number;
  fontSize: number;
  textAlign: TextAlign;
  mirrorMode: boolean;
  flipVertical: boolean;
  canFullscreen: boolean;
  isFullscreen: boolean;
  showSections: boolean;
  hasSections: boolean;
  theme: ThemeClasses;
  onTogglePlay: () => void;
  onSpeedChange: (speed: number) => void;
  onFontSizeChange: (size: number) => void;
  onCycleAlign: () => void;
  onToggleMirror: () => void;
  onToggleFlip: () => void;
  onToggleFullscreen: () => void;
  onToggleSections: () => void;
  onOpenSettings: () => void;
  onReset: () => void;
  onExit: () => void;
}

/**
 * Floating controls bar for the teleprompter.
 * Extracted from TeleprompterView for single responsibility.
 */
export default function ControlsBar({
  visible,
  isPlaying,
  isFinished,
  scrollSpeed,
  fontSize,
  textAlign,
  mirrorMode,
  flipVertical,
  canFullscreen,
  isFullscreen,
  showSections,
  hasSections,
  theme,
  onTogglePlay,
  onSpeedChange,
  onFontSizeChange,
  onCycleAlign,
  onToggleMirror,
  onToggleFlip,
  onToggleFullscreen,
  onToggleSections,
  onOpenSettings,
  onReset,
  onExit,
}: ControlsBarProps) {
  return (
    <div
      className={`fixed bottom-3 left-1/2 z-20 w-max max-w-[calc(100%-1rem)] transition-opacity max-sm:w-full max-sm:max-w-[min(calc(100%-1rem),28rem)] duration-500 sm:bottom-6 ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      style={{
        transform: [
          mirrorMode ? "scaleX(-1)" : "",
          flipVertical ? "scaleY(-1)" : "",
          mirrorMode ? "translateX(50%)" : "translateX(-50%)",
          visible ? "translateY(0)" : "translateY(1rem)",
        ]
          .filter(Boolean)
          .join(" "),
      }}
    >
      {/* Wide enough for a finger: on a phone the buttons share the row, on other touch screens they are larger. */}
      <div
        className={`flex items-center justify-center gap-1 rounded-2xl border px-2 py-2 backdrop-blur-xl animate-slide-up max-sm:gap-px max-sm:px-1 sm:gap-1.5 sm:px-3 [&_svg]:mx-auto [&>button]:cursor-pointer max-sm:[&>button]:h-10 max-sm:[&>button]:flex-1 max-sm:[&>button]:p-0 sm:pointer-coarse:[&>button]:size-9 sm:pointer-coarse:[&>button]:p-0 ${theme.ctrlBg}`}
      >
        <button
          onClick={onTogglePlay}
          className={`shrink-0 transition-colors rounded-xl p-2 ${isFinished ? "text-green-400 bg-green-400/10" : `${theme.ctrlText} ${theme.ctrlHover}`}`}
          title="Play/Pause (Space)"
          aria-label={isPlaying ? "Pause" : "Play"}
          aria-keyshortcuts="Space"
        >
          {isPlaying ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        <div className={`h-5 w-px ${theme.ctrlDivider}`} />
        {/* Speed */}
        <button
          onClick={() => onSpeedChange(Math.max(1, scrollSpeed - 1))}
          className={`shrink-0 rounded-lg p-1.5 transition-opacity ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Slower (←)"
        >
          <ChevronLeft size={14} />
        </button>
        <span
          className={`w-5 shrink-0 text-center text-xs tabular-nums ${theme.ctrlText}`}
        >
          {scrollSpeed}
        </span>
        <button
          onClick={() => onSpeedChange(Math.min(10, scrollSpeed + 1))}
          className={`shrink-0 rounded-lg p-1.5 transition-opacity ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Faster (→)"
        >
          <ChevronRight size={14} />
        </button>

        <div className={`h-5 w-px ${theme.ctrlDivider}`} />

        {/* Font size */}
        <button
          onClick={() => onFontSizeChange(Math.max(16, fontSize - 4))}
          className={`shrink-0 rounded-lg p-1.5 text-[10px] font-medium ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Smaller text (−)"
        >
          A
        </button>
        <button
          onClick={() => onFontSizeChange(Math.min(120, fontSize + 4))}
          className={`shrink-0 rounded-lg p-1.5 text-sm font-bold ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Larger text (+)"
        >
          A
        </button>
        <div className={`hidden h-5 w-px sm:block ${theme.ctrlDivider}`} />
        {/* Alignment — desktop */}
        <button
          onClick={onCycleAlign}
          className={`hidden shrink-0 rounded-lg p-1.5 sm:block ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Text alignment (A)"
        >
          {textAlign === "left" ? (
            <AlignLeft size={14} />
          ) : textAlign === "right" ? (
            <AlignRight size={14} />
          ) : (
            <AlignCenter size={14} />
          )}
        </button>

        {/* Mirror — desktop */}
        <button
          onClick={onToggleMirror}
          className={`hidden shrink-0 rounded-lg p-1.5 transition-colors sm:block ${
            mirrorMode ? theme.ctrlActive : `${theme.ctrlText} ${theme.ctrlHover}`
          }`}
          title="Mirror (M)"
        >
          <FlipHorizontal size={14} />
        </button>

        {/* Upside down — desktop */}
        <button
          onClick={onToggleFlip}
          className={`hidden shrink-0 rounded-lg p-1.5 transition-colors sm:block ${
            flipVertical ? theme.ctrlActive : `${theme.ctrlText} ${theme.ctrlHover}`
          }`}
          title="Upside down (R)"
        >
          <FlipVertical size={14} />
        </button>

        {/* Fullscreen */}
        {canFullscreen && (
          <button
            onClick={onToggleFullscreen}
            className={`shrink-0 rounded-lg p-1.5 transition-colors ${
              isFullscreen
                ? theme.ctrlActive
                : `${theme.ctrlText} ${theme.ctrlHover}`
            }`}
            title="Full screen (F)"
          >
            {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>
        )}

        <div className={`h-5 w-px ${theme.ctrlDivider}`} />

        {/* Sections */}
        {hasSections && (
          <button
            onClick={onToggleSections}
            className={`shrink-0 rounded-lg p-1.5 transition-colors ${
              showSections
                ? theme.ctrlActive
                : `${theme.ctrlText} ${theme.ctrlHover}`
            }`}
            title="Sections (S)"
          >
            <List size={14} />
          </button>
        )}

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className={`shrink-0 rounded-lg p-1.5 ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Settings"
        >
          <Settings size={14} />
        </button>

        {/* Reset */}
        <button
          onClick={onReset}
          className={`shrink-0 rounded-lg p-1.5 ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Back to the start"
        >
          <RotateCcw size={14} />
        </button>

        <button
          onClick={onExit}
          className={`shrink-0 rounded-lg p-1.5 ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Exit (Esc)"
        >
          <LogOut size={14} />
        </button>
      </div>
    </div>
  );
}
