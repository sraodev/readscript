"use client";

import { useEffect, useSyncExternalStore } from "react";
import { setSettings, useSettings } from "@/lib/mac/settings";
import { usePrompter } from "@/lib/mac/use-prompter";
import { useRecorder } from "@/lib/mac/use-recorder";
import { CameraPreview, RecordingDot } from "./Camera";
import { PrompterLines, type Row } from "./PrompterLines";

/** How strongly the current line and the lines after it stand out from the background, in percent. */
const LINE_STRENGTHS = [100, 56, 43, 36];
const HINT = "text-[15px]";

function subscribeToResize(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

/**
 * The script filling a display. A glass teleprompter reflects the screen, so that mode is mirrored.
 * Some glass and some mounts also need the text upside down.
 */
export function ScreenView() {
  const { textScale, textColor, background, upsideDown } = useSettings();
  const width = useSyncExternalStore(subscribeToResize, () => window.innerWidth);
  const mirrored = window.readscript.session.info?.mode === "glass";
  const fontSize = 60 * textScale;
  const prompter = usePrompter({ maxWidth: width * 0.8, fontSize, fontWeight: 500 });
  const { camera, waiting, recording, problem } = useRecorder(prompter?.title ?? "", prompter?.phase);
  const notice = problem ?? prompter?.notice;
  const actions = prompter?.actions;

  useEffect(() => {
    if (!actions) return;
    const keys: Record<string, () => void> = {
      " ": actions.toggle,
      Escape: actions.close,
      ArrowUp: actions.back,
      ArrowDown: actions.forward,
      "[": actions.previousSection,
      "]": actions.nextSection,
      r: () => setSettings({ upsideDown: !upsideDown }),
      "-": actions.slower,
      "=": actions.faster,
      "+": actions.faster,
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const action = keys[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [actions, upsideDown]);

  const shade = (percent: number) => `color-mix(in srgb, ${textColor} ${percent}%, ${background})`;
  const rows: Row[] = LINE_STRENGTHS.map((strength, index) => ({
    fontSize,
    lineHeight: fontSize * 1.5,
    fontWeight: index === 0 ? 500 : 400,
    color: shade(strength),
  }));

  return (
    <main
      className="flex h-screen cursor-none flex-col items-center justify-center gap-8"
      style={{
        backgroundColor: background,
        color: textColor,
        fontFamily: prompter?.fontFamily,
        transform: `scale(${mirrored ? -1 : 1}, ${upsideDown ? -1 : 1})`,
      }}
    >
      {recording && <RecordingDot className="absolute top-6 left-6" />}
      {prompter?.phase === "ready" && (
        <>
          {(camera || waiting) && <CameraPreview camera={camera} className="h-[270px] w-[480px] rounded-3xl" />}
          <h1 className="text-[40px] font-medium">{prompter.title || "Untitled"}</h1>
          <p className={HINT} style={{ color: shade(62) }}>
            {camera ? "Space starts the script and the video. Esc closes." : "Space starts and pauses. Esc closes."}
          </p>
        </>
      )}
      {prompter?.phase === "countdown" && (
        <>
          <div key={prompter.count} className="mac-fade text-[160px] leading-none font-medium">
            {prompter.count}
          </div>
          <p className={HINT} style={{ color: shade(62) }}>
            Space starts and pauses. Esc closes.
          </p>
        </>
      )}
      {prompter && prompter.phase !== "ready" && prompter.phase !== "countdown" && (
        <div className="w-full transition-opacity" style={{ opacity: prompter.phase === "paused" ? 0.5 : 1 }}>
          <PrompterLines
            lines={prompter.lines}
            line={prompter.line}
            spoken={prompter.spoken}
            spokenColor={shade(LINE_STRENGTHS[2])}
            rows={rows}
          />
        </div>
      )}
      {notice && (
        <p role="status" className={`absolute inset-x-0 bottom-10 text-center ${HINT}`} style={{ color: shade(62) }}>
          {notice}
        </p>
      )}
    </main>
  );
}
