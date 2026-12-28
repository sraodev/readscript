"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronLeft,
  ChevronRight,
  FlipHorizontal2,
  FlipVertical2,
  List,
  Maximize,
  Minimize,
  RotateCcw,
  Settings,
} from "lucide-react";
import type { ReactNode } from "react";
import type { ControlsBarProps } from "./ControlsBar";

const ICON = { size: 18, strokeWidth: 2.25 };
const ALIGN = { left: AlignLeft, center: AlignCenter, right: AlignRight };

interface RoundProps {
  title: string;
  onClick: () => void;
  /** Set for a button that turns something on and off. */
  on?: boolean;
  className?: string;
  children: ReactNode;
}

function Round({ title, onClick, on, className = "", children }: RoundProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={on}
      className={`glass-button size-10 max-[379px]:size-9 sm:size-12 ${on ? "glass-on" : ""} ${className}`}
    >
      {children}
    </button>
  );
}

/** Two buttons in one capsule, with what they change between them. */
function Capsule({ children }: { children: ReactNode }) {
  return (
    <div className="glass flex h-10 items-center rounded-full px-0.5 [--sheen:0.24] max-[379px]:h-9 sm:h-12 sm:px-1.5 [&_button]:flex [&_button]:h-full [&_button]:w-8 [&_button]:cursor-pointer [&_button]:items-center [&_button]:justify-center [&_button]:rounded-full max-[379px]:[&_button]:w-6 sm:[&_button]:w-9">
      {children}
    </div>
  );
}

/** The reader's controls on the website: round glass, with the record button of a camera in the middle. */
export default function GlassControls(props: ControlsBarProps) {
  const { isPlaying, scrollSpeed, fontSize, textAlign, mirrorMode, flipVertical, isFullscreen } = props;
  const Align = ALIGN[textAlign];

  return (
    <div
      // While the text is mirrored or upside down, the controls stay readable and at the bottom.
      className={`absolute inset-x-0 z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 px-1 sm:gap-3 ${flipVertical ? "top-3 sm:top-6" : "bottom-3 sm:bottom-6"}`}
      style={{ transform: `scale(${mirrorMode ? -1 : 1}, ${flipVertical ? -1 : 1})` }}
    >
      <div className="flex items-center justify-end gap-1.5 sm:gap-2.5">
        <Capsule>
          <button onClick={() => props.onSpeedChange(Math.max(1, scrollSpeed - 1))} title="Slower (←)">
            <ChevronLeft {...ICON} />
          </button>
          <span className="w-4 text-center text-[15px] font-medium tabular-nums">{scrollSpeed}</span>
          <button onClick={() => props.onSpeedChange(Math.min(10, scrollSpeed + 1))} title="Faster (→)">
            <ChevronRight {...ICON} />
          </button>
        </Capsule>
        <Capsule>
          <button onClick={() => props.onFontSizeChange(Math.max(16, fontSize - 4))} title="Smaller text (−)" className="text-[13px] font-medium">
            A
          </button>
          <button onClick={() => props.onFontSizeChange(Math.min(120, fontSize + 4))} title="Larger text (+)" className="text-xl font-medium">
            A
          </button>
        </Capsule>
        <Round title="Text alignment (A)" onClick={props.onCycleAlign} className="max-sm:hidden">
          <Align {...ICON} />
        </Round>
      </div>

      <button
        onClick={props.onTogglePlay}
        title="Play/Pause (Space)"
        aria-label={isPlaying ? "Pause" : "Play"}
        aria-keyshortcuts="Space"
        className="group size-15 cursor-pointer rounded-full border-[3.5px] border-white bg-black p-[2.5px] max-[379px]:size-13 sm:size-17"
      >
        {/* A circle that turns into a square while it runs. */}
        <span
          className={`block size-full bg-[#eb4e3d] transition-[border-radius,scale] duration-200 group-hover:bg-[#f0604f] motion-reduce:transition-none ${
            isPlaying ? "scale-50 rounded-[28%]" : "rounded-[50%]"
          }`}
        />
      </button>

      <div className="flex items-center gap-1.5 sm:gap-2.5">
        <Round title="Mirror (M)" on={mirrorMode} onClick={props.onToggleMirror} className="max-sm:hidden">
          <FlipHorizontal2 {...ICON} />
        </Round>
        <Round title="Upside down (R)" on={flipVertical} onClick={props.onToggleFlip} className="max-lg:hidden">
          <FlipVertical2 {...ICON} />
        </Round>
        {props.hasSections && (
          <Round title="Sections (S)" on={props.showSections} onClick={props.onToggleSections}>
            <List {...ICON} />
          </Round>
        )}
        <Round title="Full screen (F)" on={isFullscreen} onClick={props.onToggleFullscreen}>
          {isFullscreen ? <Minimize {...ICON} /> : <Maximize {...ICON} />}
        </Round>
        <Round title="Settings" onClick={props.onOpenSettings}>
          <Settings {...ICON} />
        </Round>
        <Round title="Back to the start" onClick={props.onReset} className="max-lg:hidden">
          <RotateCcw {...ICON} />
        </Round>
      </div>
    </div>
  );
}
