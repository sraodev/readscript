import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import claudePicture from "./mac-claude.webp";
import deskPicture from "./mac-desk.webp";
import { Headline, HOME_COLUMN, PILL } from "./parts";

/** Where an item sits in its group, from 0 to 1, so the group can light up in order. */
const at = (index: number, count: number) => ({ "--at": index / count }) as CSSProperties;

interface HighlightProps {
  id: string;
  title: string;
  text: string;
  link: { href: string; label: string };
  /** The one picture. */
  children: ReactNode;
}

function Highlight({ id, title, text, link, children }: HighlightProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${HOME_COLUMN} py-[clamp(80px,10vw,144px)]`}>
      <Headline id={`${id}-title`}>{title}</Headline>
      <div className="scroll-arrive mt-5 mb-[clamp(40px,5vw,72px)] flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
        <p className="max-w-[640px] text-lg leading-relaxed text-pretty text-[#b7b8c1]">{text}</p>
        <Link href={link.href} className={PILL}>
          {link.label}
        </Link>
      </div>
      {children}
    </section>
  );
}

/** A real request to Claude, and the script it left in the app. */
function Agents() {
  return (
    <Highlight
      id="agents"
      title="It works with Claude and your agents"
      text="ReadScript for Mac has its own MCP server, so Claude, Codex or another agent can put a script in your list, ready to read."
      link={{ href: "/help#ai-apps", label: "Connect Claude or Codex" }}
    >
      <div className="relative lg:pb-[8%]">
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
    </Highlight>
  );
}

/** The Island grows out of the notch as the picture is scrolled to. */
function Island() {
  return (
    <Highlight
      id="mac"
      title="On a Mac, read beside the camera"
      text="ReadScript for Mac is a full app. Its Island opens from the camera notch, stays above your other apps and moves as you speak."
      link={{ href: "/mac", label: "See the Mac app" }}
    >
      <div className="glass rounded-[clamp(20px,2.4vw,32px)] p-1.5 sm:p-2.5">
        <div className="scroll-notch relative overflow-clip rounded-[clamp(14px,1.8vw,22px)] [container-type:inline-size]">
          <Image src={deskPicture} alt="The ReadScript window with a script called The last train" unoptimized className="h-auto w-full" />
          <div className="scroll-island absolute inset-x-0 top-0 mx-auto w-[84%] rounded-b-[5cqw] bg-black pt-[7cqw] pb-[4.5cqw] text-center leading-[1.5] sm:w-[50%] sm:rounded-b-[2.6cqw] sm:pt-[3.6cqw] sm:pb-[1.8cqw]">
            <p className="text-[4.6cqw] font-medium sm:text-[2.5cqw]">I missed the last train home.</p>
            <p className="text-[4cqw] text-[#83838c] sm:text-[2.1cqw]">The next one was at five.</p>
          </div>
        </div>
      </div>
    </Highlight>
  );
}

/** The home page below the script. Everything arrives as it is scrolled to: see "Scrolling the home page" in globals.css. */
export function Tour() {
  return (
    <div className="scroll-panel bg-[#111115] [&>section+section]:pt-0">
      <Agents />
      <Island />
    </div>
  );
}
