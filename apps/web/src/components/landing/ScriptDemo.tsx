"use client";

import { useEffect, useState } from "react";
import { demoFrame, type DemoFrame } from "./demo-script";

const BEAT_MS = 380;
// Start part-way into the script, so the first view already shows spoken words.
const FIRST_BEAT = 9;

function useDemoFrame(): DemoFrame {
  const [beat, setBeat] = useState(FIRST_BEAT);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const sync = () => {
      window.clearInterval(timer);
      timer = calm.matches ? undefined : window.setInterval(() => setBeat((b) => b + 1), BEAT_MS);
    };
    sync();
    calm.addEventListener("change", sync);
    return () => {
      window.clearInterval(timer);
      calm.removeEventListener("change", sync);
    };
  }, []);

  return demoFrame(beat);
}

/** The two lines inside the Island: spoken words dim, as they do when the Mac app follows a voice. */
export function IslandScript() {
  const { words, spoken, next } = useDemoFrame();
  return (
    <>
      <div className="overflow-hidden text-[clamp(15px,2.1vw,28px)] leading-[1.45] font-medium whitespace-nowrap text-white">
        {words.map((word, i) => (
          <span key={i} className={`transition-colors duration-200 ${i < spoken ? "text-[#83838c]" : ""}`}>
            {word}{" "}
          </span>
        ))}
      </div>
      <div className="min-h-[1.5em] overflow-hidden text-[clamp(13px,1.7vw,22px)] leading-normal whitespace-nowrap text-[#83838c]">
        {next}
      </div>
    </>
  );
}

/** The web app's reading view: the current line between the one before and the one after. */
export function WebScript() {
  const { previous, words, next } = useDemoFrame();
  return (
    <>
      <div className="min-h-[1.5em] text-[15px] text-[#6e685f]">{previous}</div>
      <div className="text-[21px] font-medium text-white">{words.join(" ")}</div>
      <div className="min-h-[1.5em] text-[15px] text-[#6e685f]">{next}</div>
    </>
  );
}
