import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ClaudeAtWork } from "./ClaudeAtWork";
import deskPicture from "./mac-desk.webp";
import foldersPicture from "./mac-folders.webp";
import menuPicture from "./mac-menu.webp";
import recordPicture from "./mac-record.webp";
import { at, Headline, HOME_COLUMN, PILL, TEXT_LINK, WEB_APP } from "./parts";
import phonePicture from "./phone-remote.webp";
import countdownPicture from "./step-countdown.webp";
import openPicture from "./step-open.webp";
import readPicture from "./step-read.webp";
import settingsPicture from "./step-settings.webp";

const SECTION = `${HOME_COLUMN} py-[clamp(80px,10vw,144px)]`;

/** What a script can come from. The tiles lie as if they were dropped there. */
const SOURCES = [
  { name: ".pdf", tilt: -9, drop: 4 },
  { name: ".docx", tilt: 6, drop: 22 },
  { name: "Google Docs", tilt: -4, drop: -4 },
  { name: ".md", tilt: 9, drop: 18 },
  { name: ".txt", tilt: -7, drop: 0 },
  { name: "Paste", tilt: 5, drop: 14 },
];

// Some names do what they say.
const FEATURES: { name: ReactNode; text: string }[] = [
  {
    name: (
      <>
        Breaks lines
        <br />
        where you pause
      </>
    ),
    text: "Long lines end at sentences and clauses, where you would take a breath.",
  },
  {
    name: (
      <span className="block overflow-clip pb-[0.15em]">
        <span className="scroll-rise block" style={{ animationRange: "cover 12% cover 38%" }}>
          Scrolls at your speed
        </span>
      </span>
    ),
    text: "Set it before you start, or change it while you read.",
  },
  {
    name: (
      <>
        Counts you in{" "}
        <span aria-hidden className="scroll-words inline-block pl-[0.3em] text-[#ef3934]">
          {[3, 2, 1].map((number, index) => (
            <span key={number} style={at(index, 3)}>
              {number}{" "}
            </span>
          ))}
        </span>
      </>
    ),
    text: "A short countdown gives you time to look up.",
  },
  {
    name: <span className="scroll-mirror inline-block">Mirrors for glass</span>,
    text: "Flip the text left to right or upside down, and it reads the right way round in the reflection.",
  },
  { name: "Looks the way you like", text: "Text size, typeface, colours and margins." },
  { name: "Jumps to any section", text: "Every heading in your script is a place to jump to." },
];

const LISTENS = [
  "Speak, and the script moves with you.",
  "Stop, and it waits.",
  "Your words sit beside the camera, above your other apps.",
].map((sentence) => sentence.split(" "));

const MORE = [
  {
    name: "Record while you read",
    text: "The video ends with the script and is saved in your Movies folder.",
    picture: recordPicture,
    alt: "The Island with the script, and a red dot while the video records",
    place: "w-[92%]",
    frame: "max-md:aspect-2/1",
  },
  {
    name: "Your phone is the remote",
    text: "Scan a code, then start, pause and change the speed over your own Wi-Fi.",
    picture: phonePicture,
    alt: "The remote on a phone: Pause, Slower, Faster, Previous section, Next section and Back one line",
    place: "mt-[7%] w-[54%] rounded-[24px] border border-white/20",
  },
  {
    name: "Folders and search",
    text: "Keep scripts together, and find one by any word in it.",
    picture: foldersPicture,
    alt: "The list of scripts, with a search and two folders called Bakery and Podcast",
    place: "w-full",
  },
];

const STEPS = [
  { name: "Open your script", text: "Write it here, paste it, or drop in a file.", picture: openPicture, alt: "The editor with a short script called The last train", tilt: "-rotate-2" },
  { name: "Set it up", text: "Choose the text size, the speed and the colours.", picture: settingsPicture, alt: "The settings beside the script: colours, typeface, weight, line height and margins", tilt: "rotate-1" },
  { name: "Press Start", text: "It fills the screen and counts you in.", picture: countdownPicture, alt: "The countdown at 3", tilt: "-rotate-1" },
  { name: "Face the camera", text: "Read as it scrolls, and pause when you need to.", picture: readPicture, alt: "The script scrolling, with the line being read in white", tilt: "rotate-2" },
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

/** What the Mac app does with your voice, one sentence to a line. The words fill in as they are scrolled to. */
function Listens() {
  const total = LISTENS.flat().length;
  return (
    <div className="scroll-words mt-[clamp(32px,4.5vw,64px)] space-y-[0.3em] text-[clamp(27px,4.3vw,62px)] leading-[1.14] font-medium tracking-[-0.035em]">
      {LISTENS.map((words, line) => (
        <p key={line} className="text-balance">
          {words.map((word, index) => (
            <span key={index} style={at(LISTENS.slice(0, line).flat().length + index, total)}>
              {word}{" "}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

/** Claude and other agents, inside the part about the Mac. */
function Agents() {
  return (
    <section aria-labelledby="agents-title" className={`${SECTION} pt-0`}>
      <Headline id="agents-title">It works with Claude and your agents</Headline>
      <div className="scroll-arrive mt-5 mb-[clamp(40px,5vw,72px)] flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
        <p className="max-w-[640px] text-lg leading-relaxed text-pretty text-[#b7b8c1]">
          ReadScript for Mac has its own MCP server, so Claude, Codex or another agent can put a script in your list, ready to read.
        </p>
        <Link href="/help#ai-apps" className={PILL}>
          Connect Claude or Codex
        </Link>
      </div>
      <ClaudeAtWork moving />
    </section>
  );
}

/** The rest of what the Mac app adds, each with a picture of the app. */
function More() {
  return (
    <section aria-labelledby="more-title" className={`${SECTION} pt-0`}>
      <Headline id="more-title">More on your Mac</Headline>
      <ul className="mt-[clamp(32px,4.5vw,64px)] grid gap-x-8 gap-y-12 md:grid-cols-3">
        {MORE.map(({ name, text, picture, alt, place, frame = "" }) => (
          <li key={name} className="scroll-arrive">
            <div className="glass rounded-[clamp(18px,2vw,28px)] p-1.5 sm:p-2">
              <div className={`flex aspect-4/3 justify-center overflow-hidden rounded-[clamp(12px,1.5vw,20px)] bg-linear-to-b from-[#2a2a31] to-[#0d0d10] ${frame}`}>
                <Image src={picture} alt={alt} unoptimized className={`h-auto self-start ${place}`} />
              </div>
            </div>
            <h3 className="mt-6 text-xl font-medium">{name}</h3>
            <p className="mt-2 max-w-[380px] text-lg leading-relaxed text-pretty text-[#b7b8c1]">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** What ReadScript does, below the reader on the home page. Everything arrives as it is scrolled to: see "Scrolling the home page" in globals.css. */
export function Tour() {
  return (
    <>
      <section aria-labelledby="sources-title" className={`${SECTION} pb-0`}>
        <Headline id="sources-title">Start with the script you have</Headline>
        <p className="scroll-arrive mt-4 max-w-[560px] text-lg leading-relaxed text-pretty text-[#b7b8c1]">
          Drop in a file, paste a Google Docs link, or paste the text. Leftover formatting is cleaned up.
        </p>
        <ul className="mx-auto mt-[clamp(40px,5vw,72px)] grid max-w-[1160px] grid-cols-3 pb-[4%] sm:grid-cols-6">
          {SOURCES.map(({ name, tilt, drop }, index) => (
            <li
              key={name}
              className="scroll-drop glass flex aspect-square items-center justify-center rounded-[24%] p-2 text-center text-[clamp(19px,2.3vw,34px)] leading-[1.1] font-medium tracking-[-0.03em]"
              style={{ ...at(index, SOURCES.length), "--tilt": `${tilt}deg`, "--drop": `${drop}%` } as CSSProperties}
            >
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="features-title" className={SECTION}>
        <Headline id="features-title">What it does with your script</Headline>
        <p className="scroll-arrive mt-4 text-lg text-pretty text-[#b7b8c1]">All of this runs in your browser. There is nothing to install.</p>
        {/* From sm up the menu has this button all the way down the page. */}
        <Link href={WEB_APP} className={`${PILL} mt-6 sm:hidden`}>
          Open web app
        </Link>
        <dl className="mt-[clamp(40px,6vw,80px)] border-b border-white/10">
          {FEATURES.map(({ name, text }) => (
            <div key={text} className="scroll-light grid items-baseline gap-x-12 gap-y-3 border-t border-white/10 py-[clamp(24px,3vw,44px)] md:grid-cols-2">
              <dt className="text-[clamp(28px,4vw,58px)] leading-[1.08] font-medium tracking-[-0.04em]">{name}</dt>
              <dd className="max-w-[480px] text-lg leading-relaxed text-pretty text-[#b7b8c1]">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="scroll-panel bg-[#111115]">
        <section aria-labelledby="mac-title" className={SECTION}>
          <Headline id="mac-title">On a Mac, it listens</Headline>
          <Listens />
          <div className="relative mt-[clamp(48px,7vw,96px)]">
            <div className="glass rounded-[clamp(20px,2.4vw,32px)] p-1.5 sm:p-2.5">
              <div className="scroll-notch relative overflow-clip rounded-[clamp(14px,1.8vw,22px)] [container-type:inline-size]">
                <Image src={deskPicture} alt="The ReadScript window with a script called The last train" unoptimized className="h-auto w-full" />
                <div className="scroll-island absolute inset-x-0 top-0 mx-auto w-[84%] rounded-b-[5cqw] bg-black pt-[7cqw] pb-[4.5cqw] text-center leading-[1.5] sm:w-[50%] sm:rounded-b-[2.6cqw] sm:pt-[3.6cqw] sm:pb-[1.8cqw]">
                  <p className="text-[4.6cqw] font-medium sm:text-[2.5cqw]">I missed the last train home.</p>
                  <p className="text-[4cqw] text-[#83838c] sm:text-[2.1cqw]">The next one was at five.</p>
                </div>
              </div>
            </div>
            <div className="scroll-float glass absolute right-[3%] -bottom-[28%] w-[140px] sm:-bottom-[14%] sm:w-[clamp(180px,27vw,370px)] rounded-[clamp(18px,2vw,28px)] p-1.5 sm:p-2">
              <Image
                src={menuPicture}
                alt="The Start menu: Island, Full screen, Glass teleprompter, Follow my voice, Record video, and Finish in 0:20"
                unoptimized
                className="h-auto w-full rounded-[clamp(12px,1.5vw,20px)]"
              />
            </div>
          </div>
          <p className="mt-[clamp(72px,9vw,120px)] text-lg text-pretty text-[#b7b8c1]">
            ReadScript for Mac is a full app of its own. It needs macOS 13 or later.{" "}
            <Link href="/mac" className={`${TEXT_LINK} whitespace-nowrap`}>
              See the Mac app
            </Link>
          </p>
        </section>
        <Agents />
        <More />
      </div>

      <section aria-labelledby="steps-title" className={SECTION}>
        <Headline id="steps-title">From script to camera</Headline>
        <ol className="scroll-steps mt-[clamp(48px,6vw,88px)] grid gap-x-8 md:grid-cols-4">
          {STEPS.map(({ name, text, picture, alt, tilt }, index) => (
            <li key={name} style={at(index, STEPS.length)}>
              <h3 className="text-xl font-medium">{name}</h3>
              <p className="mt-2 max-w-[260px] text-lg leading-relaxed text-balance text-[#b7b8c1]">{text}</p>
              <div className={`glass mt-7 max-w-[420px] rounded-[20px] p-1.5 ${tilt}`}>
                <Image src={picture} alt={alt} unoptimized className="h-auto w-full rounded-[14px]" />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* A phone has no keyboard to run it from. */}
      <section aria-labelledby="keys-title" className={`${HOME_COLUMN} pb-[clamp(80px,10vw,144px)] max-sm:hidden`}>
        <Headline id="keys-title">Run it from the keyboard</Headline>
        <dl className="mt-[clamp(32px,4.5vw,64px)] grid grid-cols-2 gap-x-12 border-b border-white/10">
          {KEYS.map(({ keys, does }) => (
            <div key={does} className="scroll-light flex items-center justify-between border-t border-white/10 py-4">
              <dt className="text-lg">{does}</dt>
              <dd className="flex gap-1.5">
                {keys.map((key) => (
                  <kbd key={key} className="glass flex h-10 min-w-10 items-center justify-center rounded-[10px] px-3 font-sans">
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
