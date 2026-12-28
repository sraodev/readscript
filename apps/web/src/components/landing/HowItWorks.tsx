import type { CSSProperties } from "react";
import { Dot, Heading, Sheet, Wrap } from "./parts";

const STEPS = [
  { name: "Write or import", text: "Type, paste, or drop in a file. Leftover formatting is cleaned up." },
  { name: "Set it up", text: "Pick the text size and speed. Mirror it if you read through glass." },
  { name: "Press Start", text: "Read after the countdown. Space pauses, and Esc takes you back to the script." },
];

// The web app's keys while reading. They match the handler in TeleprompterView.
const KEYS = [
  { caps: ["Space"], does: "Play or pause" },
  { caps: ["Esc"], does: "Leave" },
  { caps: ["↑", "↓"], does: "Previous or next line" },
  { caps: ["←", "→"], does: "Slower or faster" },
  { caps: ["+", "−"], does: "Larger or smaller text" },
  { caps: ["F"], does: "Full screen" },
  { caps: ["M"], does: "Mirror" },
  { caps: ["R"], does: "Flip upside down" },
  { caps: ["A"], does: "Align left, centre or right" },
  { caps: ["S"], does: "Show sections" },
];

export function HowItWorks() {
  return (
    <Sheet id="how" tone="raised" labelledBy="how-title" className="pt-[clamp(64px,8vw,112px)] pb-[clamp(96px,10vw,144px)]">
      <Wrap>
        <Heading id="how-title">How it works</Heading>

        {/* The line beside each step fills as the row crosses the screen, one step after another. */}
        <ol className="site-track mt-[clamp(32px,4vw,56px)] flex flex-wrap gap-x-8 gap-y-10">
          {STEPS.map(({ name, text }, i) => (
            <li key={name} className="min-w-0 flex-[1_1_260px]">
              <div aria-hidden className="flex items-center gap-3">
                <span className="size-2.5 rounded-full bg-site-accent" />
                <span className="relative h-0.5 flex-1 rounded-full bg-site-cream/14">
                  <span className="site-fill absolute inset-0 rounded-full bg-site-accent" style={{ "--i": i } as CSSProperties} />
                </span>
              </div>
              <div className="mt-5 font-mono text-[13px] text-site-cream-3">{i + 1}</div>
              <h3 className="mt-1 text-[28px] font-medium tracking-[-0.025em]">{name}</h3>
              <p className="mt-2 max-w-[340px] text-site-cream-2">{text}</p>
            </li>
          ))}
        </ol>

        <div id="keys" className="mt-[clamp(72px,9vw,128px)] flex scroll-mt-10 flex-wrap gap-x-16 gap-y-6">
          <div className="max-w-[420px] flex-[1_1_300px]">
            <h2 className="text-[clamp(28px,3.4vw,48px)] leading-[1.05] font-medium tracking-[-0.03em]">
              Hands on the keyboard
              <Dot />
            </h2>
            <p className="mt-4 text-site-cream-2">
              Run the web app from the keyboard while you read, so the mouse stays out of the shot.
            </p>
          </div>
          <dl className="grid flex-[999_1_520px] grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-x-12">
            {KEYS.map(({ caps, does }) => (
              <div key={does} className="flex min-h-14 items-center gap-4 border-t border-site-cream/10">
                <dt className="flex flex-none basis-[84px] gap-1.5">
                  {caps.map((cap) => (
                    <kbd
                      key={cap}
                      className="inline-flex h-[30px] min-w-[30px] items-center justify-center rounded-md border border-site-cream/14 bg-site-ink-3 px-2 font-mono text-[13px]"
                    >
                      {cap}
                    </kbd>
                  ))}
                </dt>
                <dd>{does}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Wrap>
    </Sheet>
  );
}
