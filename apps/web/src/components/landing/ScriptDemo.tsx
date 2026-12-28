"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Teleprompter } from "@/components/TeleprompterView";
import { DEFAULT_SETTINGS } from "@/store";
import { VoiceDots } from "./VoiceDots";

// The whole of the home page's story is this one script, read by the real reader.
const SCRIPT = `ReadScript.
Stop fumbling
your words.
Finish your next video
without memorizing a word.
# Say it the way you wrote it.
Read your next video
to the camera.
You never have to
learn it by heart.
# Start with the script you have.
.pdf .docx .md .txt
Google Docs, or just paste it.
Leftover formatting is cleaned up.
# What does it do with your script?
It breaks lines where you pause,
where you would take a breath.
It goes at your speed.
Change it while you read.
It counts you in. 3 2 1
It mirrors for glass.
The reflection reads
the right way round.
It looks the way you like.
Jump to any section.
All of this runs in your browser.
There is nothing to install.
# On a Mac, it listens.
Speak, and the script
moves with you.
Stop, and it waits.
Your words sit beside the camera,
above your other apps.
# From script to camera.
1 Open your script.
2 Set it up.
3 Press Start.
4 Face the camera.
Read as it scrolls.
Pause when you need to.
Or let Claude write the script.`;

const RED = "text-[#ef3934]";

/** Some lines do what they say, at the moment they are read. */
function drawLine(line: string, ahead: number): ReactNode {
  if (line === "It mirrors for glass.") {
    return <span className={`inline-block transition-transform duration-700 motion-reduce:transition-none ${ahead > 0 ? "-scale-x-100" : ""}`}>{line}</span>;
  }
  if (line === "It looks the way you like.") {
    return (
      <>
        It looks <span className="font-serif">the way</span> <span className="font-mono tracking-[-0.08em] [word-spacing:-0.3em]">you like.</span>
      </>
    );
  }
  if (line.startsWith(".pdf")) {
    return line.split(" ").map((type) => (
      <span key={type} className="glass mx-[0.12em] inline-block rounded-full px-[0.5em] text-[0.72em]">
        {type}
      </span>
    ));
  }

  const count = line.match(/^(.*)3 2 1$/);
  if (count) {
    return (
      <>
        {count[1]}
        <span className={RED}>3 2 1</span>
      </>
    );
  }
  const step = line.match(/^(\d) (.*)$/);
  if (step) {
    return (
      <>
        <span className={RED}>{step[1]}</span> {step[2]}
      </>
    );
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
    marginX: 4,
    bgColor: "#07070a",
    textColor: "#ffffff",
  });

  return (
    <div ref={trackRef} className="h-[560svh]">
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
