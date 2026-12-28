"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { useAppStore } from "@/store";
import type { Settings, TextAlign } from "@/store";
import { useCountdown } from "@/hooks/useCountdown";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import { usePageScroll } from "@/hooks/usePageScroll";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useAutoHideControls } from "@/hooks/useAutoHideControls";
import { useSmartLines } from "@/hooks/useSmartLines";
import {
  parseLines,
  isHeading,
  displayLine,
  formatTime,
  isLightBackground,
  getThemeClasses,
} from "@/lib/teleprompter-utils";
import SettingsDrawer from "./SettingsDrawer";
import ControlsBar from "./ControlsBar";
import GlassControls from "./GlassControls";
import TeleprompterLine from "./TeleprompterLine";
import { Timer } from "lucide-react";

interface TeleprompterViewProps {
  onExit: () => void;
}

export default function TeleprompterView({ onExit }: TeleprompterViewProps) {
  const { activeScriptId, scripts, settings, updateSettings } = useAppStore();
  const script = scripts.find((s) => s.id === activeScriptId);
  return (
    <Teleprompter
      content={script?.content ?? ""}
      settings={settings}
      updateSettings={updateSettings}
      onExit={onExit}
    />
  );
}

interface TeleprompterProps {
  content: string;
  settings: Settings;
  updateSettings: (changes: Partial<Settings>) => void;
  /** Without it the reader is part of a page: it plays by itself, starts again at the end and leaves the page free to scroll. */
  onExit?: () => void;
  /** Drawn behind the text. Gets the line being read, or null while paused. */
  backdrop?: (line: string | null) => ReactNode;
  /** Draws a line in its own way. `ahead` is how many lines away it is: 0 is being read, below 0 has been. */
  renderLine?: (line: string, ahead: number) => ReactNode;
  /** The tall part of the page that the reader is pinned in. Scrolling through it moves the script. */
  trackRef?: RefObject<HTMLElement | null>;
}

export function Teleprompter({ content, settings, updateSettings, onExit, backdrop, renderLine, trackRef }: TeleprompterProps) {
  const preview = !onExit;
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => setViewport(entry.contentRect));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const {
    fontSize,
    scrollSpeed,
    mirrorMode,
    flipVertical,
    textAlign,
    bgColor = "#000000",
    textColor = "#cccccc",
    highlightColor = "#ffffff",
    countdown,
    marginX = 8,
    lineHeight = 1.6,
    fontFamily = "sans",
    fontWeight = 400,
  } = settings;

  const fontFamilyStyle =
    fontFamily === "serif"
      ? "Georgia, 'Times New Roman', serif"
      : fontFamily === "mono"
        ? "var(--font-geist-mono), 'Courier New', monospace"
        : "var(--font-geist-sans), system-ui, sans-serif";

  // --- Smart line breaking: split paragraphs at natural speech pauses ---
  const rawLines = useMemo(() => parseLines(content), [content]);
  const displaySize = preview && viewport.width
    ? Math.round(fontSize * Math.min(1.25, Math.max(0.44, viewport.width / 1440)))
    : fontSize;
  const lines = useSmartLines({
    width: viewport.width,
    rawLines,
    fontSize: displaySize,
    fontFamily: fontFamilyStyle,
    fontWeight,
    marginX,
  });

  const sections = useMemo(() => {
    return lines
      .map((line, index) => ({ line, index }))
      .filter(({ line }) => isHeading(line))
      .map(({ line, index }) => ({
        label: displayLine(line),
        lineIndex: index,
      }));
  }, [lines]);

  // --- Core state ---
  const [currentLine, setCurrentLine] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showSections, setShowSections] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);

  // --- Theme ---
  const isLight = useMemo(() => isLightBackground(bgColor), [bgColor]);
  const theme = useMemo(() => getThemeClasses(isLight), [isLight]);
  const cueColor = preview && !isLight ? "#b8afff" : highlightColor;

  // --- Hooks ---
  const { rootRef, isFullscreen, toggle: toggleFullscreen, exit: exitFullscreen } =
    useFullscreen();

  const { visible: showControls, resetTimer: resetControlsTimer } =
    useAutoHideControls();

  const countdownState = useCountdown({
    enabled: countdown,
    onComplete: () => setIsPlaying(!preview),
  });

  const centerOnCue = useCallback((i: number) => {
    const el = lineRefs.current[i];
    const container = containerRef.current;
    if (el && container) {
      container.scrollTop = el.offsetTop + el.offsetHeight / 2 - container.clientHeight * 0.33;
    }
  }, []);

  // Keeps the line in place when the page changes size. Not when the line changes: then the page is moving it.
  const lineRead = useRef(0);
  useLayoutEffect(() => {
    lineRead.current = currentLine;
  }, [currentLine]);
  useLayoutEffect(() => {
    if (preview) centerOnCue(lineRead.current);
  }, [preview, lines, viewport, lineHeight, centerOnCue]);

  const pageProgress = usePageScroll({ trackRef, containerRef, lineRefs, onLineChange: setCurrentLine });

  const jumpToLine = useCallback((i: number) => {
    centerOnCue(i);
    setCurrentLine(i);
    setIsFinished(false);
    resetControlsTimer();
  }, [centerOnCue, resetControlsTimer]);

  const handleScrollFinished = useCallback(() => {
    if (preview) {
      // Starts again from where the page is, so there is always script left to scroll to.
      const container = containerRef.current;
      if (container && pageProgress.current > 0) {
        container.scrollTop = pageProgress.current * (container.scrollHeight - container.clientHeight);
      } else {
        jumpToLine(0);
      }
      setElapsedSeconds(0);
      return;
    }
    setIsPlaying(false);
    setIsFinished(true);
  }, [preview, jumpToLine, pageProgress]);

  useAutoScroll({
    isPlaying,
    isSuspended: false,
    // The page sizes its own text, so smaller text also moves more slowly.
    scrollSpeed: scrollSpeed * (displaySize / fontSize),
    containerRef,
    lineRefs,
    onLineChange: setCurrentLine,
    onFinished: handleScrollFinished,
  });

  const measured = viewport.width > 0;
  useEffect(() => {
    if (!preview || !measured || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = setTimeout(() => setIsPlaying(true), 1200);
    return () => clearTimeout(start);
  }, [preview, measured]);

  // --- Elapsed timer ---
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // --- Derived values ---
  const progress =
    lines.length > 1 ? (currentLine / (lines.length - 1)) * 100 : 0;

  const estimatedRemaining = useMemo(() => {
    if (progress <= 0 || elapsedSeconds <= 0) return null;
    const totalEstimate = elapsedSeconds / (progress / 100);
    return Math.max(0, Math.round(totalEstimate - elapsedSeconds));
  }, [progress, elapsedSeconds]);

  // --- Actions ---
  const cycleTextAlign = useCallback(() => {
    const order: TextAlign[] = ["left", "center", "right"];
    const idx = order.indexOf(textAlign);
    updateSettings({ textAlign: order[(idx + 1) % order.length] });
  }, [textAlign, updateSettings]);

  const handleExit = useCallback(() => {
    setIsPlaying(false);
    exitFullscreen();
    onExit?.();
  }, [onExit, exitFullscreen]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    jumpToLine(0);
    setElapsedSeconds(0);
  }, [jumpToLine]);

  // --- Keyboard shortcuts ---
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (preview) {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        // The page keeps its own keys. Only Space reaches the reader from outside it, while it is on screen.
        const root = rootRef.current;
        if (!root) return;
        const onScreen = root.getBoundingClientRect().bottom > window.innerHeight / 2;
        if (!root.contains(e.target as Node) && (e.target !== document.body || e.key !== " " || !onScreen)) return;
      }
      if (settingsOpen) {
        if (e.key === "Escape") setSettingsOpen(false);
        return;
      }
      resetControlsTimer();

      switch (e.key) {
        case " ":
          e.preventDefault();
          if (countdownState.isActive) {
            countdownState.skip();
            break;
          }
          setIsFinished(false);
          setIsPlaying((p) => !p);
          break;
        case "ArrowUp":
          e.preventDefault();
          if (currentLine > 0) jumpToLine(currentLine - 1);
          break;
        case "ArrowDown":
          e.preventDefault();
          if (currentLine < lines.length - 1) jumpToLine(currentLine + 1);
          break;
        case "ArrowLeft":
          e.preventDefault();
          updateSettings({ scrollSpeed: Math.max(1, scrollSpeed - 1) });
          break;
        case "ArrowRight":
          e.preventDefault();
          updateSettings({ scrollSpeed: Math.min(10, scrollSpeed + 1) });
          break;
        case "Escape":
          if (isFullscreen) {
            toggleFullscreen();
          } else {
            handleExit();
          }
          break;
        case "m":
        case "M":
          updateSettings({ mirrorMode: !mirrorMode });
          break;
        case "r":
        case "R":
          updateSettings({ flipVertical: !flipVertical });
          break;
        case "a":
        case "A":
          cycleTextAlign();
          break;
        case "f":
        case "F":
          toggleFullscreen();
          break;
        case "s":
        case "S":
          if (sections.length > 0) setShowSections((v) => !v);
          break;
        case "+":
        case "=":
          e.preventDefault();
          updateSettings({ fontSize: Math.min(120, fontSize + 4) });
          break;
        case "-":
        case "_":
          e.preventDefault();
          updateSettings({ fontSize: Math.max(16, fontSize - 4) });
          break;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [
    preview,
    rootRef,
    scrollSpeed,
    fontSize,
    mirrorMode,
    flipVertical,
    currentLine,
    lines.length,
    settingsOpen,
    sections.length,
    isFullscreen,
    countdownState,
    resetControlsTimer,
    updateSettings,
    toggleFullscreen,
    cycleTextAlign,
    handleExit,
    jumpToLine,
  ]);

  // --- Computed styles ---
  const alignClass =
    textAlign === "left"
      ? "text-left"
      : textAlign === "right"
        ? "text-right"
        : "text-center";

  const controlsVisible = (showControls || preview) && !countdownState.isActive;
  const Controls = preview ? GlassControls : ControlsBar;

  return (
    <div className={preview ? "relative h-full [contain:paint]" : "fixed inset-0 z-50 animate-mode-enter"}>
    <div
      ref={rootRef}
      className="absolute inset-0 select-none"
      onMouseMove={resetControlsTimer}
      onTouchStart={resetControlsTimer}
      onClick={resetControlsTimer}
      style={{
        backgroundColor: bgColor,
        ...((mirrorMode || flipVertical)
          ? {
              transform: [
                mirrorMode ? "scaleX(-1)" : "",
                flipVertical ? "scaleY(-1)" : "",
              ]
                .filter(Boolean)
                .join(" "),
            }
          : {}),
      }}
    >
      {backdrop?.(isPlaying ? displayLine(lines[currentLine] ?? "") : null)}

      {/* ───── Countdown overlay ───── */}
      {countdownState.isActive && (
        <div
          className="fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center"
          style={{
            backgroundColor: bgColor,
            ...(flipVertical ? { transform: "scaleY(-1)" } : {}),
          }}
          onClick={countdownState.skip}
        >
          <div className="relative flex items-center justify-center">
            <div
              key={`ring-${countdownState.value}`}
              className="countdown-ring absolute rounded-full"
              style={{
                width: "min(55vh, 55vw)",
                height: "min(55vh, 55vw)",
              }}
            />
            <div
              className="absolute rounded-full"
              style={{
                width: "min(55vh, 55vw)",
                height: "min(55vh, 55vw)",
                border: `2px solid ${isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.06)"}`,
              }}
            />
            <div
              key={countdownState.value}
              className="animate-count"
              style={{
                fontSize: "min(280px, 40vh, 40vw)",
                color: highlightColor,
                lineHeight: 1,
                fontWeight: 200,
                fontVariantNumeric: "tabular-nums",
                letterSpacing: "-0.02em",
              }}
            >
              {countdownState.value}
            </div>
          </div>
          <div
            className={`mt-10 text-sm tracking-widest uppercase ${theme.muted}`}
          >
            Tap to skip
          </div>
        </div>
      )}

      {/* ───── Reading pointer ───── */}
      <div
        className="pointer-events-none fixed left-0 right-0 z-10"
        style={{
          top: "33%",
          ...(flipVertical ? { transform: "scaleY(-1)" } : {}),
        }}
      >
        {/* Focus band — gradient glow zone around reading line */}
        {!preview && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "-2em",
              bottom: "-2em",
              background: `linear-gradient(to bottom, transparent, ${highlightColor}06 35%, ${highlightColor}0a 50%, ${highlightColor}06 65%, transparent)`,
            }}
          />
        )}
        {/* Bold arrow pointer — left edge */}
        <div
          className={preview ? undefined : `reading-pointer ${isPlaying ? "" : "paused"}`}
          style={{
            position: "absolute",
            left: `max(0.25rem, calc(${marginX}% - 2.5rem))`,
            top: "50%",
            transform: "translateY(-50%)",
            filter: preview ? undefined : `drop-shadow(0 0 6px ${highlightColor}40)`,
          }}
        >
          <svg
            width="18"
            height="28"
            viewBox="0 0 18 28"
            fill="none"
            style={{ display: "block" }}
          >
            <path
              d="M3 3L15 14L3 25"
              stroke={cueColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        {/* Guide line — horizontal rule at reading position */}
        {!preview && (
          <div
            style={{
              position: "absolute",
              left: `calc(${marginX}% + 1rem)`,
              right: `calc(${marginX}% + 1rem)`,
              height: "2px",
              borderRadius: "1px",
              background: `linear-gradient(to right, ${highlightColor}30, ${highlightColor}12 40%, transparent 80%)`,
            }}
          />
        )}
      </div>

      {!preview && (
        <>
          {/* ───── Cinema focus mask — top fade ───── */}
          <div
            className={`pointer-events-none fixed left-0 right-0 z-[5] ${flipVertical ? "bottom-0" : "top-0"}`}
            style={{
              height: "28%",
              background: flipVertical
                ? `linear-gradient(to top, ${bgColor} 0%, ${bgColor}e6 20%, ${bgColor}99 50%, ${bgColor}33 75%, transparent 100%)`
                : `linear-gradient(to bottom, ${bgColor} 0%, ${bgColor}e6 20%, ${bgColor}99 50%, ${bgColor}33 75%, transparent 100%)`,
            }}
          />
          {/* ───── Cinema focus mask — bottom fade ───── */}
          <div
            className={`pointer-events-none fixed left-0 right-0 z-[5] ${flipVertical ? "top-0" : "bottom-0"}`}
            style={{
              height: "35%",
              background: flipVertical
                ? `linear-gradient(to bottom, ${bgColor} 0%, ${bgColor}f2 15%, ${bgColor}b3 40%, ${bgColor}66 60%, ${bgColor}1a 85%, transparent 100%)`
                : `linear-gradient(to top, ${bgColor} 0%, ${bgColor}f2 15%, ${bgColor}b3 40%, ${bgColor}66 60%, ${bgColor}1a 85%, transparent 100%)`,
            }}
          />
        </>
      )}

      {/* ───── Scrolling text ───── */}
      <div
        ref={containerRef}
        className={`absolute inset-0 ${preview ? "overflow-hidden" : "teleprompter-scroll overflow-y-auto overflow-x-hidden"}`}
        style={preview ? {
          // Until the page has been measured, CSS works out the same size, so the first lines show at once.
          fontSize: measured ? displaySize : `clamp(${fontSize * 0.44}px, ${fontSize / 14.4}vw, ${fontSize * 1.25}px)`,
          maskImage: "linear-gradient(transparent 9%, #000 24%, #000 44%, transparent 63%)",
        } : { fontSize }}
      >
        {/* The page starts and ends with a line on the marker. Half a line is the space around it and half its height. */}
        <div style={{ height: preview ? `calc(33% - ${0.2 + lineHeight / 2}em)` : "33%" }} />

        <div
          className={`mx-auto flex flex-col ${alignClass}`}
          style={{
            paddingLeft: `${marginX}%`,
            paddingRight: `${marginX}%`,
            maxWidth: "100%",
          }}
        >
          {lines.map((line, i) => (
            <TeleprompterLine
              key={i}
              ref={(el) => { lineRefs.current[i] = el; }}
              line={line}
              index={i}
              currentLine={currentLine}
              lineHeight={lineHeight}
              fontWeight={fontWeight}
              fontFamily={fontFamilyStyle}
              textColor={textColor}
              highlightColor={highlightColor}
              textAlign={textAlign}
              plain={preview}
              render={renderLine}
              onJump={jumpToLine}
            />
          ))}
        </div>

        <div style={{ height: preview ? `calc(67% - ${0.2 + lineHeight / 2}em)` : "67%" }} />
      </div>

      {/* ───── Progress bar ───── */}
      <div
        className={`fixed left-0 top-0 z-20 h-[2px] transition-all duration-300 ${
          controlsVisible ? "opacity-100" : "opacity-0"
        }`}
        style={{
          width: `${progress}%`,
          backgroundColor: cueColor,
        }}
      />

      {/* ───── Timer display ───── */}
      {!preview && (
        <div
          className={`fixed right-2 top-2 z-20 flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-[10px] backdrop-blur-sm transition-all duration-500 sm:right-4 sm:top-3 sm:px-2.5 sm:text-xs ${
            controlsVisible ? "opacity-100" : "opacity-0 pointer-events-none"
          } ${theme.timerBg}`}
          style={{
            ...(mirrorMode || flipVertical
              ? {
                  transform: [
                    mirrorMode ? "scaleX(-1)" : "",
                    flipVertical ? "scaleY(-1)" : "",
                  ]
                    .filter(Boolean)
                    .join(" "),
                }
              : {}),
          }}
        >
          <Timer size={11} className="hidden sm:block" />
          <span>{formatTime(elapsedSeconds)}</span>
          {estimatedRemaining !== null && (
            <>
              <span className={`hidden sm:inline ${theme.muted}`}>/</span>
              <span className={`hidden sm:inline ${theme.subtle}`}>
                -{formatTime(estimatedRemaining)}
              </span>
            </>
          )}
        </div>
      )}

      {/* ───── Controls bar ───── */}
      <Controls
        visible={controlsVisible}
        isPlaying={isPlaying}
        isFinished={isFinished}
        scrollSpeed={scrollSpeed}
        fontSize={fontSize}
        textAlign={textAlign}
        mirrorMode={mirrorMode}
        flipVertical={flipVertical}
        isFullscreen={isFullscreen}
        showSections={showSections}
        hasSections={sections.length > 0}
        theme={theme}
        onTogglePlay={() => { setIsFinished(false); setIsPlaying((p) => !p); }}
        onSpeedChange={(s) => updateSettings({ scrollSpeed: s })}
        onFontSizeChange={(s) => updateSettings({ fontSize: s })}
        onCycleAlign={cycleTextAlign}
        onToggleMirror={() => updateSettings({ mirrorMode: !mirrorMode })}
        onToggleFlip={() => updateSettings({ flipVertical: !flipVertical })}
        onToggleFullscreen={toggleFullscreen}
        onToggleSections={() => setShowSections((v) => !v)}
        onOpenSettings={() => setSettingsOpen(true)}
        onReset={handleReset}
        onExit={handleExit}
      />

      {/* ───── Section markers panel ───── */}
      {showSections && sections.length > 0 && (
        <div
          className={`fixed left-2 top-1/2 z-30 -translate-y-1/2 transition-all duration-300 sm:left-3 ${
            controlsVisible
              ? "opacity-100"
              : "opacity-0 pointer-events-none"
          }`}
          style={
            mirrorMode || flipVertical
              ? {
                  transform: [
                    mirrorMode ? "scaleX(-1)" : "",
                    flipVertical ? "scaleY(-1)" : "",
                    "translateY(-50%)",
                  ]
                    .filter(Boolean)
                    .join(" "),
                }
              : undefined
          }
        >
          <div
            className={`flex max-h-[50vh] flex-col gap-0.5 overflow-y-auto rounded-xl border px-1 py-1.5 backdrop-blur-xl teleprompter-scroll sm:max-h-[60vh] ${theme.panelBg}`}
            style={{ maxWidth: "clamp(120px, 25vw, 180px)" }}
          >
            {sections.map((section, idx) => {
              const nextSection = sections[idx + 1];
              const isCurrent =
                currentLine >= section.lineIndex &&
                (!nextSection || currentLine < nextSection.lineIndex);

              return (
                <button
                  key={section.lineIndex}
                  onClick={() => jumpToLine(section.lineIndex)}
                  className={`rounded-lg px-2 py-1.5 text-left text-[10px] leading-tight transition-all truncate sm:px-2.5 sm:text-[11px] ${
                    isCurrent
                      ? isLight
                        ? "bg-black/10 text-black font-medium"
                        : "bg-white/10 text-white font-medium"
                      : theme.subtleHover
                  }`}
                  title={section.label}
                >
                  {section.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ───── Settings drawer ───── */}
      <SettingsDrawer
        preview={preview}
        settings={settings}
        updateSettings={updateSettings}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        isLightBg={isLight}
      />
    </div>
    </div>
  );
}
