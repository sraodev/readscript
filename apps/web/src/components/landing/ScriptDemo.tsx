"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Teleprompter } from "@/components/TeleprompterView";
import { DEFAULT_SETTINGS } from "@/store";
import { VoiceDots } from "./VoiceDots";

// Two spaces mark where a line may break on a narrow screen.
const SCRIPT = `ReadScript.
Stop fumbling  your words,
go with the Flow.
Finish your  next video
without  memorizing a word.
Let Claude  write the script.`;

const RED = "text-[#ef3934]";

function drawLine(line: string, ahead: number): ReactNode {
  if (line === "go with the Flow.") {
    return <strong className={`${RED} font-bold`}>{line}</strong>;
  }
  // The line being read ends with the red dot of the logo.
  if (ahead === 0 && line.endsWith(".")) {
    return (
      <>
        {line.slice(0, -1)}
        <span className={RED}>.</span>
      </>
    );
  }
  return line;
}

/**
 * The opening of the home page. It plays by itself, and scrolling the page moves the script along,
 * because the reader stays pinned until the last line. `children` go below it and stay in view too.
 */
export function ScriptDemo({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [settings, setSettings] = useState({
    ...DEFAULT_SETTINGS,
    countdown: false,
    fontSize: 72,
    lineHeight: 1.3,
    marginX: 0,
    bgColor: "#07070a",
    textColor: "#ffffff",
  });

  return (
    <div ref={trackRef} className="h-[165svh]">
      {/* A very short window shows the bottom of the reader, where its controls are. */}
      <div className="sticky top-[min(0px,calc(100svh-600px))] flex h-svh min-h-[600px] flex-col">
        <section aria-label="ReadScript, reading a script about itself" className="min-h-0 w-full flex-1">
          <Teleprompter
            content={SCRIPT}
            settings={settings}
            updateSettings={(changes) => setSettings((current) => ({ ...current, ...changes }))}
            backdrop={(line) => <VoiceDots line={line} />}
            renderLine={drawLine}
            trackRef={trackRef}
          />
        </section>
        {children}
      </div>
    </div>
  );
}
