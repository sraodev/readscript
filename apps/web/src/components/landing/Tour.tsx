import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import claudePicture from "./mac-claude.webp";
import deskPicture from "./mac-desk.webp";
import menuPicture from "./mac-menu.webp";
import { Headline, HOME_COLUMN, TEXT_LINK } from "./parts";
import countdownPicture from "./step-countdown.webp";
import openPicture from "./step-open.webp";
import readPicture from "./step-read.webp";
import settingsPicture from "./step-settings.webp";

const SECTION = `${HOME_COLUMN} py-[clamp(80px,10vw,144px)]`;
const LEAD = "text-lg leading-relaxed text-pretty text-[#b7b8c1]";

/** Where an item sits in its group, from 0 to 1, so the group can light up in order. */
const at = (index: number, count: number) => ({ "--at": index / count }) as CSSProperties;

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
  { name: "Scrolls at your speed", text: "Set it before you start, or change it while you read." },
  {
    name: (
      <>
        Counts you in{" "}
        <span aria-hidden className="scroll-words inline-block pl-[0.2em] text-[#ef3934]">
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
  {
    name: (
      <>
        Looks <span className="font-serif tracking-[-0.02em]">the way</span> <span className="font-mono tracking-[-0.08em] [word-spacing:-0.3em]">you like</span>
      </>
    ),
    text: "Text size, typeface, colours and margins.",
  },
  { name: "Jumps to any section", text: "Every heading in your script is a place to jump to." },
];

const LISTENS = [
  "Speak, and the script moves with you.",
  "Stop, and it waits.",
  "Your words sit beside the camera, above your other apps.",
].map((sentence) => sentence.split(" "));

const STEPS = [
  { name: "Open your script", text: "Write it here, paste it, or drop in a file.", picture: openPicture, alt: "The editor with a short script called The last train" },
  { name: "Set it up", text: "Choose the text size, the speed and the colours.", picture: settingsPicture, alt: "The settings beside the script: colours, typeface, weight, line height and margins" },
  { name: "Press Start", text: "It fills the screen and counts you in.", picture: countdownPicture, alt: "The countdown at 3" },
  { name: "Face the camera", text: "Read as it scrolls, and pause when you need to.", picture: readPicture, alt: "The script scrolling, with the line being read in white" },
];

const AGENTS = [
  { name: "Claude Code, Codex and others", text: "Any agent on your Mac that speaks MCP can connect. Settings copies the setup for you." },
  { name: "Read, write and start", text: "An agent can list your scripts, read them, write new ones and put one on the screen. It cannot delete any." },
  { name: "Off until you turn it on", text: "The switch is in Settings. What an agent reads goes to the company that runs it." },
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

/** A heading in the rolling script. */
function RollHeading({ id, children, text }: { id?: string; children: ReactNode; text?: string }) {
  return (
    <div className="scroll-line pt-[clamp(72px,16svh,168px)] pb-[clamp(20px,4svh,40px)]">
      <Headline id={id}>{children}</Headline>
      {text && <p className={`mx-auto mt-4 max-w-[600px] ${LEAD}`}>{text}</p>}
    </div>
  );
}

function RollLine({ name, text, children }: { name: ReactNode; text: string; children?: ReactNode }) {
  return (
    <div className="scroll-line py-[clamp(24px,5svh,56px)]">
      <h3 className="text-[clamp(32px,5vw,74px)] leading-[1.08] font-medium tracking-[-0.04em] text-balance">{name}</h3>
      <p className={`mx-auto mt-3 max-w-[520px] ${LEAD}`}>{text}</p>
      {children}
    </div>
  );
}

/** What the Mac app does with your voice, one sentence to a line. The words fill in as they are scrolled to. */
function Listens() {
  const total = LISTENS.flat().length;
  return (
    <div className="scroll-words space-y-[0.3em] text-[clamp(27px,4.3vw,62px)] leading-[1.14] font-medium tracking-[-0.035em]">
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

/**
 * What ReadScript does, as one script that rolls while the page is scrolled. Like in the reader,
 * a line lights up when it reaches the marker and dims once it has been read.
 */
function ScriptRoll() {
  return (
    <section id="features" aria-labelledby="features-title" className="relative overflow-clip pb-[clamp(80px,14svh,144px)] text-center">
      <div aria-hidden className="pointer-events-none sticky top-1/2 h-0">
        <ChevronRight className="absolute left-0.5 -translate-y-1/2 text-[#ef3934] sm:left-3 lg:left-7" size={32} strokeWidth={2.5} />
      </div>
      <div className={`${HOME_COLUMN} max-sm:px-8`}>
        <RollHeading id="features-title" text="Read your next video to the camera. You never have to learn it by heart.">
          Say it the way you wrote it
        </RollHeading>

        <RollHeading text="Drop in a file, paste a Google Docs link, or paste the text. Leftover formatting is cleaned up.">
          Start with the script you have
        </RollHeading>
        <ul className="mx-auto mt-4 grid max-w-[1000px] grid-cols-3 pb-[4%] sm:grid-cols-6">
          {SOURCES.map(({ name, tilt, drop }, index) => (
            <li
              key={name}
              className="scroll-drop glass flex aspect-square items-center justify-center rounded-[24%] p-2 text-center text-[clamp(18px,2vw,30px)] leading-[1.1] font-medium tracking-[-0.03em]"
              style={{ ...at(index, SOURCES.length), "--tilt": `${tilt}deg`, "--drop": `${drop}%` } as CSSProperties}
            >
              {name}
            </li>
          ))}
        </ul>

        <RollHeading text="All of this runs in your browser. There is nothing to install.">What it does with your script</RollHeading>
        {FEATURES.map((feature) => (
          <RollLine key={feature.text} {...feature} />
        ))}

        <RollHeading>On a Mac, it listens</RollHeading>
        <Listens />

        <RollHeading>From script to camera</RollHeading>
        <ol>
          {STEPS.map(({ name, text, picture, alt }, index) => (
            <li key={name}>
              <RollLine
                name={
                  <>
                    <span aria-hidden className="text-[#ef3934]">{index + 1}</span> {name}
                  </>
                }
                text={text}
              >
                <div className="glass mx-auto mt-7 max-w-[560px] rounded-[20px] p-1.5">
                  <Image src={picture} alt={alt} unoptimized className="h-auto w-full rounded-[14px]" />
                </div>
              </RollLine>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** A real request to Claude, and the script it left in the app. */
function Agents() {
  return (
    <section id="agents" aria-labelledby="agents-title" className={SECTION}>
      <Headline id="agents-title">It works with Claude and your agents</Headline>
      <p className={`scroll-arrive mt-5 max-w-[640px] ${LEAD}`}>
        ReadScript for Mac has its own MCP server. Ask Claude, Codex or another agent for a script, and it is in your list, ready to read.
      </p>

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

      <dl className="mt-[clamp(48px,6vw,88px)] grid gap-x-10 gap-y-8 md:grid-cols-3">
        {AGENTS.map(({ name, text }) => (
          <div key={name} className="scroll-light border-t border-white/15 pt-5">
            <dt className="text-xl font-medium">{name}</dt>
            <dd className={`mt-2 ${LEAD}`}>{text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-lg">
        <Link href="/help#ai-apps" className={TEXT_LINK}>
          Connect Claude or Codex
        </Link>
      </p>
    </section>
  );
}

/** The Island grows out of the notch as the picture is scrolled to. */
function Island() {
  return (
    <section aria-labelledby="island-title" className={`${SECTION} pt-0`}>
      <Headline id="island-title">It opens from the camera notch</Headline>
      <p className={`scroll-arrive mt-5 max-w-[640px] ${LEAD}`}>
        This is the Island. It stays above your other apps, so your eyes stay near the camera. On a Mac without a notch, it sits at the top of the screen.
      </p>
      <div className="relative mt-[clamp(40px,5vw,72px)]">
        <div className="glass rounded-[clamp(20px,2.4vw,32px)] p-1.5 sm:p-2.5">
          <div className="scroll-notch relative overflow-clip rounded-[clamp(14px,1.8vw,22px)] [container-type:inline-size]">
            <Image src={deskPicture} alt="The ReadScript window with a script called The last train" unoptimized className="h-auto w-full" />
            <div className="scroll-island absolute inset-x-0 top-0 mx-auto w-[84%] rounded-b-[5cqw] bg-black pt-[7cqw] pb-[4.5cqw] text-center leading-[1.5] sm:w-[50%] sm:rounded-b-[2.6cqw] sm:pt-[3.6cqw] sm:pb-[1.8cqw]">
              <p className="text-[4.6cqw] font-medium sm:text-[2.5cqw]">I missed the last train home.</p>
              <p className="text-[4cqw] text-[#83838c] sm:text-[2.1cqw]">The next one was at five.</p>
            </div>
          </div>
        </div>
        <div className="scroll-float glass absolute right-[3%] -bottom-[14%] w-[clamp(180px,27vw,370px)] rounded-[clamp(18px,2vw,28px)] p-2 max-sm:hidden">
          <Image
            src={menuPicture}
            alt="The Start menu: Island, Full screen, Glass teleprompter, Follow my voice, and Finish in 0:20"
            unoptimized
            className="h-auto w-full rounded-[clamp(12px,1.5vw,20px)]"
          />
        </div>
      </div>
      <p className={`mt-8 sm:mt-[clamp(72px,9vw,120px)] ${LEAD}`}>
        ReadScript for Mac is a full app of its own. It needs Apple silicon and macOS 13 or later.{" "}
        <Link href="/mac" className={`${TEXT_LINK} whitespace-nowrap`}>
          See the Mac app
        </Link>
      </p>
    </section>
  );
}

/** What ReadScript does, below the reader on the home page. Everything arrives as it is scrolled to: see "Scrolling the home page" in globals.css. */
export function Tour() {
  return (
    <>
      <ScriptRoll />

      <div id="mac" className="scroll-panel bg-[#111115]">
        <Agents />
        <Island />
      </div>

      {/* A phone has no keyboard to run it from. */}
      <section aria-labelledby="keys-title" className={`${SECTION} max-sm:hidden`}>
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
