import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import appPicture from "./mac-app.webp";
import { TEXT_LINK } from "./parts";

const COLUMN = "mx-auto w-full max-w-[1200px] px-4 sm:px-6";
const SECTION = "py-[clamp(88px,13vw,176px)]";

const FEATURES = [
  { name: "Opens the script you have", text: "PDF, Word, text, Markdown or a Google Docs link. Or paste it. Leftover formatting is cleaned up." },
  { name: "Breaks lines where you pause", text: "Long lines end at sentences and clauses, where you would take a breath." },
  { name: "Scrolls at your speed", text: "Set it before you start, or change it while you read." },
  { name: "Counts you in", text: "A short countdown gives you time to look up." },
  { name: "Mirrors for glass", text: "Flip the text left to right or upside down, and it reads the right way round in the reflection." },
  { name: "Looks the way you like", text: "Text size, typeface, colours and margins." },
  { name: "Jumps to any section", text: "Every heading in your script is a place to jump to." },
];

const LISTENS = [
  "Speak, and the script moves with you.",
  "Stop, and it waits.",
  "Your words sit beside the camera, above your other apps.",
];

const STEPS = [
  { name: "Open your script", text: "Write it here, paste it, or drop in a file." },
  { name: "Set it up", text: "Choose the text size, the speed and the colours." },
  { name: "Press Start", text: "It fills the screen and counts you in." },
  { name: "Face the camera", text: "Read as it scrolls. Space pauses it." },
];

const KEYS = [
  { keys: ["Space"], does: "Play or pause" },
  { keys: ["↑", "↓"], does: "Move a line" },
  { keys: ["←", "→"], does: "Speed" },
  { keys: ["+", "−"], does: "Text size" },
  { keys: ["F"], does: "Full screen" },
  { keys: ["M"], does: "Mirror" },
  { keys: ["R"], does: "Upside down" },
  { keys: ["A"], does: "Alignment" },
  { keys: ["S"], does: "Sections" },
  { keys: ["Esc"], does: "Back to your script" },
];

/** Where an item sits in its group, from 0 to 1, so the group can light up in order. */
const at = (index: number, count: number) => ({ "--at": index / count }) as CSSProperties;

/** A large heading that ends with the red dot of the logo. */
export function Headline({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="overflow-clip pb-[0.12em] text-[clamp(38px,6.2vw,84px)] leading-[1.04] font-medium tracking-[-0.045em] text-balance">
      <span className="scroll-rise block">
        {children}
        <span className="text-[#ef3934]">.</span>
      </span>
    </h2>
  );
}

function Listens() {
  const words = LISTENS.flatMap((sentence) => [...sentence.split(" "), "•"]).slice(0, -1);
  return (
    <p className="scroll-words mt-[clamp(36px,5vw,64px)] max-w-[1000px] text-[clamp(26px,3.9vw,52px)] leading-[1.22] font-medium tracking-[-0.03em]">
      {words.map((word, index) =>
        word === "•" ? (
          <span key={index} aria-hidden className="text-[#ef3934]">
            •{" "}
          </span>
        ) : (
          <span key={index} style={at(index, words.length)}>
            {word}{" "}
          </span>
        ),
      )}
    </p>
  );
}

/** What ReadScript does, below the reader on the home page. Everything arrives as it is scrolled to: see "Scrolling the home page" in globals.css. */
export function Tour() {
  return (
    <>
      <section id="features" aria-labelledby="features-title" className={`${COLUMN} ${SECTION}`}>
        <Headline id="features-title">What it does with your script</Headline>
        <p className="scroll-arrive mt-5 text-lg text-[#b7b8c1]">All of this runs in your browser. There is nothing to install.</p>
        <dl className="mt-[clamp(40px,6vw,80px)] border-b border-white/10">
          {FEATURES.map(({ name, text }) => (
            <div key={name} className="scroll-light grid items-baseline gap-x-12 gap-y-2 border-t border-white/10 py-[clamp(22px,2.8vw,36px)] md:grid-cols-[1.3fr_1fr]">
              <dt className="text-[clamp(25px,3.1vw,42px)] leading-tight font-medium tracking-[-0.03em]">{name}</dt>
              <dd className="max-w-[440px] leading-relaxed text-[#b7b8c1]">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="mac" aria-labelledby="mac-title" className="scroll-panel rounded-t-[clamp(28px,4vw,48px)] bg-[#111115]">
        <div className={`${COLUMN} ${SECTION}`}>
          <Headline id="mac-title">On a Mac, it listens</Headline>
          <Listens />
          <Image
            src={appPicture}
            alt="The ReadScript window with a script in it, and above it the Island showing the line being read"
            unoptimized
            sizes="(min-width: 1200px) 1152px, 100vw"
            className="scroll-arrive mt-[clamp(48px,7vw,96px)] h-auto w-full rounded-2xl border border-white/15"
          />
          <p className="mt-6 text-[#b7b8c1]">
            ReadScript for Mac is a full app of its own.{" "}
            <Link href="/mac" className={TEXT_LINK}>
              See the Mac app
            </Link>
          </p>
        </div>
      </section>

      <section aria-labelledby="steps-title" className={`${COLUMN} ${SECTION}`}>
        <Headline id="steps-title">From script to camera</Headline>
        <ol className="scroll-steps mt-[clamp(48px,7vw,96px)] grid gap-x-8 md:grid-cols-4">
          {STEPS.map(({ name, text }, index) => (
            <li key={name} style={at(index, STEPS.length)}>
              <h3 className="text-xl font-medium">{name}</h3>
              <p className="mt-1.5 max-w-[260px] leading-relaxed text-[#b7b8c1]">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="keys-title" className={`${COLUMN} pb-[clamp(88px,13vw,176px)]`}>
        <Headline id="keys-title">Run it from the keyboard</Headline>
        <dl className="mt-[clamp(36px,5vw,64px)] grid gap-x-12 sm:grid-cols-2">
          {KEYS.map(({ keys, does }) => (
            <div key={does} className="scroll-light flex items-center justify-between border-t border-white/10 py-4">
              <dt className="text-lg">{does}</dt>
              <dd className="flex gap-1.5">
                {keys.map((key) => (
                  <kbd key={key} className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 px-2.5 font-sans text-sm">
                    {key}
                  </kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
