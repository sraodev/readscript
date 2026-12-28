import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import claudePicture from "./mac-claude.webp";
import deskPicture from "./mac-desk.webp";
import fullPicture from "./mac-full.webp";
import glassPicture from "./mac-glass.webp";
import { Headline, HOME_COLUMN, MAC_DOWNLOAD, PILL } from "./parts";

const SECTION = `${HOME_COLUMN} py-[clamp(80px,10vw,144px)]`;
const LEAD = "text-lg leading-relaxed text-pretty text-[#b7b8c1]";
const SMALL_HEADING = "text-[clamp(24px,2.6vw,36px)] leading-tight font-medium tracking-[-0.03em]";

/** Where an item sits in its group, from 0 to 1, so the group can light up in order. */
const at = (index: number, count: number) => ({ "--at": index / count }) as CSSProperties;

const TOOLS = [
  { name: "list_scripts", does: "Lists your scripts" },
  { name: "read_script", does: "Reads one of them" },
  { name: "create_script", does: "Saves a new one" },
  { name: "update_script", does: "Changes one, unless you edited it in the meantime" },
  { name: "start_script", does: "Puts one on your screen" },
];

const CONNECT = [
  "In Settings, turn on “Let AI apps use my scripts”.",
  "Copy the setup for Claude Code, Codex or another app.",
  "Paste it there, then ask for a script.",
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

/** A real request to Claude, the script it left in the app, and how to connect. */
function Agents() {
  return (
    <section id="agents" aria-labelledby="agents-title" className={SECTION}>
      <Headline id="agents-title">It works with Claude and your agents</Headline>
      <div className="scroll-arrive mt-5 flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
        <p className={`max-w-[640px] ${LEAD}`}>
          ReadScript for Mac has its own MCP server. Ask Claude, Codex or another agent for a script, and it is in your list, ready to read.
        </p>
        <Link href="/help#ai-apps" className={PILL}>
          Connect Claude or Codex
        </Link>
      </div>

      <div className="relative mt-[clamp(40px,5vw,72px)] lg:pb-[8%]">
        <div className="scroll-arrive glass rounded-[clamp(18px,2vw,28px)] p-1.5 sm:p-2 lg:ml-auto lg:w-[74%]">
          <Image
            src={claudePicture}
            alt="The ReadScript window with a new script in the list, Maya's Birthday Toast, written by Claude"
            unoptimized
            className="h-auto w-full rounded-[clamp(12px,1.5vw,20px)]"
          />
        </div>
        <div className="scroll-words glass relative mx-auto -mt-10 flex max-w-[460px] flex-col gap-5 rounded-[clamp(20px,2vw,28px)] p-5 text-[17px] leading-relaxed sm:p-7 lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:w-[40%]">
          <p style={at(0, 4)} className="ml-8 self-end rounded-[18px] bg-white/10 px-4 py-2.5">
            Write a 30-second toast for Maya’s birthday and put it in ReadScript.
          </p>
          <div style={at(1, 4)}>
            <p className="text-sm text-[#a1a1aa]">Claude used</p>
            <p className="mt-1 font-mono text-[15px] text-[#c4b5fd]">create_script</p>
          </div>
          <p style={at(2, 4)}>The toast is saved in ReadScript as “Maya’s Birthday Toast”.</p>
        </div>
      </div>

      <div className="mt-[clamp(56px,7vw,104px)] grid items-start gap-x-16 gap-y-14 lg:grid-cols-2">
        <div>
          <h3 className={SMALL_HEADING}>What an agent can do</h3>
          <dl className="mt-6 border-b border-white/10">
            {TOOLS.map(({ name, does }) => (
              <div key={name} className="scroll-light grid gap-x-6 border-t border-white/10 py-4 sm:grid-cols-[170px_1fr]">
                <dt className="font-mono text-[15px] leading-7">{name}</dt>
                <dd className={LEAD}>{does}</dd>
              </div>
            ))}
          </dl>
          <p className={`mt-5 ${LEAD}`}>None of them can delete a script.</p>
        </div>
        <div>
          <h3 className={SMALL_HEADING}>Off until you turn it on</h3>
          <ol className="mt-6 border-b border-white/10">
            {CONNECT.map((step, index) => (
              <li key={step} className="scroll-light flex gap-4 border-t border-white/10 py-4 text-lg leading-relaxed">
                <span aria-hidden className="text-[#ef3934] tabular-nums">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <p className={`mt-5 ${LEAD}`}>What an agent reads goes to the company that runs it. Turn the switch off, and it gets nothing.</p>
        </div>
      </div>
    </section>
  );
}

const WAYS = [
  {
    name: "Full screen",
    text: "The whole screen is your script, in your size, typeface and colours.",
    picture: fullPicture,
    alt: "The Mac app reading a script on the full screen",
  },
  {
    name: "Glass teleprompter",
    text: "The words are mirrored. They read the right way round in the glass in front of your lens.",
    picture: glassPicture,
    alt: "The Mac app showing the same script mirrored",
  },
];

/** The Island grows out of the notch as the picture is scrolled to. */
function Ways() {
  return (
    <section aria-labelledby="ways-title" className={`${SECTION} pt-0`}>
      <Headline id="ways-title">Three ways to read on a Mac</Headline>
      <div className="mt-[clamp(40px,5vw,72px)]">
        <div className="glass rounded-[clamp(20px,2.4vw,32px)] p-1.5 sm:p-2.5">
          <div className="scroll-notch relative overflow-clip rounded-[clamp(14px,1.8vw,22px)] [container-type:inline-size]">
            <Image src={deskPicture} alt="The ReadScript window with a script called The last train" unoptimized className="h-auto w-full" />
            <div className="scroll-island absolute inset-x-0 top-0 mx-auto w-[84%] rounded-b-[5cqw] bg-black pt-[7cqw] pb-[4.5cqw] text-center leading-[1.5] sm:w-[50%] sm:rounded-b-[2.6cqw] sm:pt-[3.6cqw] sm:pb-[1.8cqw]">
              <p className="text-[4.6cqw] font-medium sm:text-[2.5cqw]">I missed the last train home.</p>
              <p className="text-[4cqw] text-[#83838c] sm:text-[2.1cqw]">The next one was at five.</p>
            </div>
          </div>
        </div>
        <h3 className={`mt-6 ${SMALL_HEADING}`}>The Island</h3>
        <p className={`mt-2 max-w-[640px] ${LEAD}`}>
          It opens from the camera notch and stays above your other apps, so your eyes stay near the camera. On a Mac without a notch, it sits at the top of the screen.
        </p>
      </div>
      <div className="mt-[clamp(48px,6vw,88px)] grid gap-x-6 gap-y-12 md:grid-cols-2 lg:gap-x-10">
        {WAYS.map(({ name, text, picture, alt }) => (
          <div key={name} className="scroll-arrive">
            <div className="glass rounded-[clamp(18px,2vw,28px)] p-1.5 sm:p-2">
              <Image src={picture} alt={alt} unoptimized className="h-auto w-full rounded-[clamp(12px,1.5vw,20px)]" />
            </div>
            <h3 className={`mt-6 ${SMALL_HEADING}`}>{name}</h3>
            <p className={`mt-2 max-w-[520px] ${LEAD}`}>{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-[clamp(48px,6vw,88px)] flex flex-wrap items-center justify-between gap-x-12 gap-y-6 border-t border-white/10 pt-8">
        <p className={LEAD}>ReadScript for Mac is a full app of its own. It needs Apple silicon and macOS 13 or later.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/mac" className={PILL}>
            See the Mac app
          </Link>
          <a href={MAC_DOWNLOAD} className={PILL}>
            Download for Mac
          </a>
        </div>
      </div>
    </section>
  );
}

/** The home page below the script. Everything arrives as it is scrolled to: see "Scrolling the home page" in globals.css. */
export function Tour() {
  return (
    <>
      <div id="mac" className="scroll-panel bg-[#111115]">
        <Agents />
        <Ways />
      </div>

      {/* A phone has no keyboard to run it from. */}
      <section aria-labelledby="keys-title" className={`${SECTION} max-sm:hidden`}>
        <Headline id="keys-title">Run it from the keyboard</Headline>
        <dl className="mt-[clamp(32px,4.5vw,64px)] grid grid-cols-2 gap-x-12 border-b border-white/10">
          {KEYS.map(({ keys, does }) => (
            <div key={does} className="scroll-light flex items-center justify-between border-t border-white/10 py-4">
              <dt className="text-lg">{does}</dt>
              <dd className="flex gap-2">
                {keys.map((key) => (
                  <kbd key={key} className="glass flex h-11 min-w-11 items-center justify-center rounded-full px-4 font-sans">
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
