"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { nextSection, previousSection, scriptWords, sectionStarts } from "@/lib/teleprompter-utils";
import { useAppStore, type FontFamily } from "@/store";
import type { Phase, VoiceFailure } from "./bridge";
import { createFollower } from "./follow";
import { clampWpm, lineSeconds, secondsLeft } from "./pace";
import { breakIntoLines } from "./script-text";
import { setSettings, useSettings } from "./settings";

const WPM_STEP = 10;
const DONE_HOLD_MS = 1500;
const NOTICE_MS = 8000;

const VOICE_NOTICES: Record<VoiceFailure, string> = {
  microphone:
    "The microphone is off for ReadScript, so the script scrolls by time. Turn it on in System Settings, under Privacy & Security.",
  speech:
    "Speech Recognition is off for ReadScript, so the script scrolls by time. Turn it on in System Settings, under Privacy & Security.",
  unavailable: "Your voice can’t be followed right now, so the script scrolls by time.",
};

/** Both come with every Mac. Without an entry, the app's own typeface is used. */
const FONTS: Partial<Record<FontFamily, string>> = { serif: "Georgia", mono: "Menlo" };

interface TextLayout {
  /** The widest a line may be, in pixels. */
  maxWidth: number;
  fontSize: number;
  fontWeight: number;
}

export interface Prompter {
  title: string;
  /** The typeface chosen in Settings, or undefined for the app's own. */
  fontFamily: string | undefined;
  phase: Phase;
  /** The number showing during the countdown. */
  count: number;
  lines: string[][];
  line: number;
  /** While following the voice: how many words of the current line were spoken. Otherwise 0. */
  spoken: number;
  following: boolean;
  secondsLeft: number;
  notice: string | null;
  /** The same object until one of the actions changes, so it can be a hook dependency. */
  actions: PrompterActions;
}

export interface PrompterActions {
  /** Starts, pauses or resumes; during the countdown, starts at once. */
  toggle(): void;
  /** Goes to the start of the line before. */
  back(): void;
  forward(): void;
  previousSection(): void;
  nextSection(): void;
  slower(): void;
  faster(): void;
  close(): void;
}

/**
 * Reads the current script: countdown, then line by line, paced by the speaker's
 * voice or by time. Shared by the Island, full screen and glass windows.
 * Null until the text has been measured, and when there is nothing to read.
 */
export function usePrompter({ maxWidth, fontSize, fontWeight }: TextLayout): Prompter | null {
  const settings = useSettings();
  const fontFamily = FONTS[settings.typeface];
  // The script as it was when reading started. Later edits do not move the text being read.
  const [script] = useState(() => {
    const { scripts, activeScriptId } = useAppStore.getState();
    return scripts.find((candidate) => candidate.id === activeScriptId) ?? null;
  });
  const words = useMemo(() => (script ? scriptWords(script.content) : []), [script]);
  const sections = useMemo(() => (script ? sectionStarts(script.content) : []), [script]);
  const total = words.length;

  const [lines, setLines] = useState<string[][] | null>(null);
  const [phase, setPhase] = useState<Exclude<Phase, "done">>(
    // Before a recording, the speaker first sees the camera and starts when ready.
    settings.countdown && !window.readscript.session.info?.record ? "countdown" : "ready",
  );
  const [count, setCount] = useState(3);
  const [position, setPosition] = useState(0);
  const [voiceFailure, setVoiceFailure] = useState<VoiceFailure | null>(null);
  const [noticeOver, setNoticeOver] = useState(false);
  const [tick, setTick] = useState({ line: 0, fraction: 0 });

  // Words read so far. The ref lets the voice handler read it without restarting the microphone.
  const positionRef = useRef(0);
  const moveTo = useCallback((next: number) => {
    positionRef.current = next;
    setPosition(next);
  }, []);

  useEffect(() => {
    if (total === 0) window.readscript.session.close("empty");
  }, [total]);

  useEffect(() => {
    if (!script || total === 0) return;
    let cancelled = false;
    const font = `${fontWeight} ${fontSize}px ${fontFamily ?? getComputedStyle(document.body).fontFamily}`;
    // Measuring before the font has loaded would use the fallback font's widths.
    document.fonts.load(font).then(() => {
      if (!cancelled) setLines(breakIntoLines(script.content, maxWidth, font));
    });
    return () => {
      cancelled = true;
    };
  }, [script, total, maxWidth, fontSize, fontWeight, fontFamily]);

  /** starts[i] is the position of line i's first word; the last entry is the word count. */
  const starts = useMemo(() => {
    const result = [0];
    for (const line of lines ?? []) result.push(result[result.length - 1] + line.length);
    return result;
  }, [lines]);
  const lineCount = lines?.length ?? 0;
  const line = Math.max(0, Math.min(lineCount - 1, starts.findLastIndex((start) => start <= position)));
  const seconds = useMemo(() => (lines ? lineSeconds(lines, settings.wpm) : []), [lines, settings.wpm]);
  const following = settings.voice && voiceFailure === null;
  const current: Phase = lines !== null && position >= total ? "done" : phase;

  useEffect(() => {
    window.readscript.session.report(current);
  }, [current]);

  useEffect(() => {
    if (current !== "countdown") return;
    const timer = setTimeout(() => (count > 1 ? setCount(count - 1) : setPhase("reading")), 1000);
    return () => clearTimeout(timer);
  }, [current, count]);

  useEffect(() => {
    if (current !== "done") return;
    const timer = setTimeout(() => window.readscript.session.close("done"), DONE_HOLD_MS);
    return () => clearTimeout(timer);
  }, [current]);

  // Scrolling by time. `resume` remembers how far through a line a pause or a pace change came.
  const resume = useRef({ line: 0, fraction: 0 });
  useEffect(() => {
    if (current !== "reading" || following) return;
    const duration = seconds[line] * 1000;
    const done = resume.current.line === line ? resume.current.fraction : 0;
    const startedAt = performance.now() - duration * done;
    const fraction = () => Math.min(1, (performance.now() - startedAt) / duration);
    let finished = false;
    const timer = setTimeout(() => {
      finished = true;
      moveTo(starts[line + 1]);
    }, duration * (1 - done));
    const ticker = setInterval(() => setTick({ line, fraction: fraction() }), 250);
    return () => {
      clearTimeout(timer);
      clearInterval(ticker);
      resume.current = finished ? { line: line + 1, fraction: 0 } : { line, fraction: fraction() };
    };
  }, [current, following, seconds, line, starts, moveTo]);

  // Scrolling by voice.
  const follower = useMemo(() => createFollower(words), [words]);
  useEffect(() => {
    if (current !== "reading" || !following) return;
    const { voice } = window.readscript;
    const stopEvents = voice.onEvent((event) => {
      if (event.type === "heard") moveTo(follower.advance(positionRef.current, event.text));
      if (event.type === "error") setVoiceFailure(event.reason);
    });
    voice.start();
    return () => {
      stopEvents();
      voice.stop();
    };
  }, [current, following, follower, moveTo]);

  useEffect(() => {
    if (voiceFailure === null) return;
    const timer = setTimeout(() => setNoticeOver(true), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [voiceFailure]);

  const actions = useMemo<PrompterActions>(
    () => ({
      toggle: () =>
        setPhase((now) => {
          if (now === "reading") return "paused";
          return now === "ready" && settings.countdown ? "countdown" : "reading";
        }),
      back: () => moveTo(starts[Math.max(0, line - 1)]),
      forward: () => moveTo(starts[Math.min(lineCount, line + 1)]),
      // Measured from the start of the line, so a second press goes one section further back.
      previousSection: () => sections.length > 0 && moveTo(previousSection(sections, starts[line])),
      nextSection: () => moveTo(nextSection(sections, positionRef.current)),
      slower: () => setSettings({ wpm: clampWpm(settings.wpm - WPM_STEP) }),
      faster: () => setSettings({ wpm: clampWpm(settings.wpm + WPM_STEP) }),
      close: () => window.readscript.session.close("user"),
    }),
    [moveTo, starts, line, lineCount, sections, settings.wpm, settings.countdown],
  );

  // Commands from the menu bar item, the shortcuts and a clicker.
  useEffect(() => window.readscript.session.onCommand((command) => actions[command]()), [actions]);

  if (!script || !lines) return null;
  return {
    title: script.title,
    fontFamily,
    phase: current,
    count,
    lines,
    line,
    spoken: following ? position - starts[line] : 0,
    following,
    secondsLeft: following
      ? ((total - position) / settings.wpm) * 60
      : secondsLeft(seconds, line, tick.line === line ? tick.fraction : 0),
    notice: voiceFailure !== null && !noticeOver ? VOICE_NOTICES[voiceFailure] : null,
    actions,
  };
}
