import type { CSSProperties } from "react";
import { Heading, Sheet, Wrap } from "./parts";

const FEATURES = [
  { name: "Follows your voice", text: "Speak and the script moves with you. Stop and it waits.", on: "Mac" },
  {
    name: "Reads from the Island",
    text: "On a MacBook the script opens out of the camera notch as an Island, so your eyes stay on the lens.",
    on: "Mac",
  },
  {
    name: "Breaks lines where you pause",
    text: "Lines end at sentences and clauses, where you would take a breath.",
    on: "Web and Mac",
  },
  {
    name: "Takes your script as it is",
    text: "PDF, Word, text or Markdown files, or a Google Docs link.",
    on: "Web and Mac",
  },
  { name: "Keeps a steady pace", text: "Without your voice, the script scrolls at the speed you set.", on: "Web and Mac" },
  { name: "Mirrors for teleprompter glass", text: "Flip the text for a beam-splitter rig.", on: "Web and Mac" },
  { name: "Counts you in", text: "A short countdown before the first line.", on: "Web and Mac" },
  { name: "Jumps between sections", text: "Headings in your script become places to jump to.", on: "Web" },
];

const USES = ["For video calls", "recorded lessons", "keynotes", "YouTube videos", "interviews", "podcasts", "wedding toasts"];

export function Features() {
  return (
    <Sheet id="features" tone="ink" drift labelledBy="features-title" className="pt-[clamp(64px,8vw,112px)] pb-[clamp(96px,10vw,144px)]">
      <Wrap>
        <Heading id="features-title">What it does</Heading>

        <div className="mt-[clamp(32px,4vw,56px)] border-b border-site-cream/10">
          {FEATURES.map(({ name, text, on }) => (
            <div key={name} className="site-rise flex flex-wrap items-baseline gap-x-12 gap-y-2 border-t border-site-cream/10 py-7">
              <h3 className="flex-[1_1_400px] text-[clamp(26px,3.1vw,44px)] leading-[1.1] font-medium tracking-[-0.03em]">
                {name}
              </h3>
              <p className="max-w-[460px] flex-[1_1_320px] text-[17px] text-site-cream-2">{text}</p>
              <span className="flex-none basis-24 font-mono text-[13px] text-site-cream-3 lg:text-right">{on}</span>
            </div>
          ))}
        </div>

        {/* Each phrase lights up in turn as the line crosses the screen. */}
        <p className="site-track mt-[clamp(64px,8vw,112px)] max-w-[1120px] text-[clamp(28px,3.9vw,56px)] leading-[1.14] font-medium tracking-[-0.03em]">
          {USES.map((use, i) => (
            <span key={use}>
              {i > 0 && <span aria-hidden className="text-site-accent"> • </span>}
              <span className="site-lit" style={{ "--i": i } as CSSProperties}>
                {use}
              </span>
            </span>
          ))}
        </p>
      </Wrap>
    </Sheet>
  );
}
