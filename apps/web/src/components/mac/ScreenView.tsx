"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useSettings } from "@/lib/mac/settings";
import { usePrompter } from "@/lib/mac/use-prompter";
import { PrompterLines, type Row } from "./PrompterLines";

const LINE_COLORS = ["#fff", "#8C8C94", "#6A6A72", "#5A5A62"];
const HINT = "text-[15px] text-[#9C9CA5]";

function subscribeToResize(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

/** The script filling a display. A glass teleprompter reflects the screen, so that mode is mirrored. */
export function ScreenView() {
  const { textScale } = useSettings();
  const width = useSyncExternalStore(subscribeToResize, () => window.innerWidth);
  const mirrored = window.readscript.session.info?.mode === "glass";
  const fontSize = 60 * textScale;
  const prompter = usePrompter({ maxWidth: width * 0.8, fontSize, fontWeight: 500 });
  const actions = prompter?.actions;

  useEffect(() => {
    if (!actions) return;
    const keys: Record<string, () => void> = {
      " ": actions.toggle,
      Escape: actions.close,
      ArrowUp: actions.back,
      ArrowDown: actions.forward,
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
  }, [actions]);

  const rows: Row[] = LINE_COLORS.map((color, index) => ({
    fontSize,
    lineHeight: fontSize * 1.5,
    fontWeight: index === 0 ? 500 : 400,
    color,
  }));

  return (
    <main
      className="flex h-screen cursor-none flex-col items-center justify-center gap-8 bg-black text-white"
      style={mirrored ? { transform: "scaleX(-1)" } : undefined}
    >
      {prompter?.phase === "ready" && (
        <>
          <h1 className="text-[40px] font-medium">{prompter.title || "Untitled"}</h1>
          <p className={HINT}>Space starts and pauses. Esc closes.</p>
        </>
      )}
      {prompter?.phase === "countdown" && (
        <>
          <div key={prompter.count} className="mac-fade text-[160px] leading-none font-medium">
            {prompter.count}
          </div>
          <p className={HINT}>Space starts and pauses. Esc closes.</p>
        </>
      )}
      {prompter && prompter.phase !== "ready" && prompter.phase !== "countdown" && (
        <div className="w-full transition-opacity" style={{ opacity: prompter.phase === "paused" ? 0.5 : 1 }}>
          <PrompterLines
            lines={prompter.lines}
            line={prompter.line}
            spoken={prompter.spoken}
            spokenColor={LINE_COLORS[2]}
            rows={rows}
          />
        </div>
      )}
      {prompter?.notice && (
        <p role="status" className={`absolute inset-x-0 bottom-10 text-center ${HINT}`}>
          {prompter.notice}
        </p>
      )}
    </main>
  );
}
