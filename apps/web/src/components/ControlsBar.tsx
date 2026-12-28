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

interface ControlsBarProps {
  visible: boolean;
  isPlaying: boolean;
  isFinished: boolean;
  scrollSpeed: number;
  fontSize: number;
  textAlign: TextAlign;
  mirrorMode: boolean;
  flipVertical: boolean;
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
  onExit?: () => void;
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
  const preview = !onExit;
  const play = (
    <button
      onClick={onTogglePlay}
      className={
        preview
          ? "group -my-2 size-15 shrink-0 rounded-full max-[350px]:size-14 border-[3.5px] border-white bg-black p-[2.5px] sm:size-17"
          : `shrink-0 transition-colors rounded-xl p-2 ${isFinished ? "text-green-400 bg-green-400/10" : `${theme.ctrlText} ${theme.ctrlHover}`}`
      }
      title="Play/Pause (Space)"
      aria-label={isPlaying ? "Pause" : "Play"}
      aria-keyshortcuts="Space"
    >
      {preview ? (
        // The record button of a camera: a circle that turns into a square while it runs.
        <span
          className={`block size-full bg-[#eb4e3d] transition-[border-radius,scale] duration-200 group-hover:bg-[#f0604f] motion-reduce:transition-none ${
            isPlaying ? "scale-50 rounded-[28%]" : "rounded-[50%]"
          }`}
        />
      ) : isPlaying ? (
        <Pause size={16} fill="currentColor" />
      ) : (
        <Play size={16} fill="currentColor" />
      )}
    </button>
  );
  const speedAndSize = (
    <>
      {/* Speed */}
      <button
        onClick={() => onSpeedChange(Math.max(1, scrollSpeed - 1))}
        className={`shrink-0 rounded-lg p-1.5 transition-opacity ${theme.ctrlText} ${theme.ctrlHover}`}
        title="Slower (←)"
      >
        <ChevronLeft size={14} />
      </button>
      <span
        className={`w-5 shrink-0 text-center font-mono text-xs ${theme.ctrlText}`}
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
    </>
  );
  const view = (
    <>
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

      {/* Reverse — desktop */}
      <button
        onClick={onToggleFlip}
        className={`hidden shrink-0 rounded-lg p-1.5 transition-colors sm:block ${
          flipVertical ? theme.ctrlActive : `${theme.ctrlText} ${theme.ctrlHover}`
        }`}
        title="Reverse (R)"
      >
        <FlipVertical size={14} />
      </button>

      {/* Fullscreen */}
      <button
        onClick={onToggleFullscreen}
        className={`shrink-0 rounded-lg p-1.5 transition-colors ${
          isFullscreen
            ? theme.ctrlActive
            : `${theme.ctrlText} ${theme.ctrlHover}`
        }`}
        title="Fullscreen (F)"
      >
        {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
      </button>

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
        title="Reset"
      >
        <RotateCcw size={14} />
      </button>

      {onExit && (
        <button
          onClick={onExit}
          className={`shrink-0 rounded-lg p-1.5 ${theme.ctrlText} ${theme.ctrlHover}`}
          title="Exit (Esc)"
        >
          <LogOut size={14} />
        </button>
      )}
    </>
  );

  return (
    <div
      className={`fixed bottom-3 left-1/2 z-20 w-max max-w-[calc(100%-1rem)] transition-opacity duration-500 sm:bottom-6 ${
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
      <div
        className={`${
          preview
            ? "glass grid h-14 grid-cols-[1fr_auto_1fr] gap-2 rounded-full px-2 max-[350px]:gap-1 max-[350px]:px-1 sm:gap-4 sm:px-4 sm:[&>div]:gap-1.5 [&_button]:cursor-pointer"
            : `flex flex-wrap justify-center gap-1 rounded-2xl px-2 py-2 max-[350px]:gap-px max-[350px]:px-1 sm:gap-1.5 sm:px-3 [&>button]:cursor-pointer border backdrop-blur-xl ${theme.ctrlBg}`
        } items-center animate-slide-up`}
      >
        {preview ? (
          <>
            <div className="flex items-center justify-evenly">{speedAndSize}</div>
            {play}
            <div className="flex items-center justify-evenly">{view}</div>
          </>
        ) : (
          <>
            {play}
            <div className={`h-5 w-px ${theme.ctrlDivider}`} />
            {speedAndSize}
            <div className={`hidden h-5 w-px sm:block ${theme.ctrlDivider}`} />
            {view}
          </>
        )}
      </div>
    </div>
  );
}
