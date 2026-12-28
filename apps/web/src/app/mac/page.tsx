import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ClaudeAtWork } from "@/components/landing/ClaudeAtWork";
import appPicture from "@/components/landing/mac-app.webp";
import fullPicture from "@/components/landing/mac-full.webp";
import glassPicture from "@/components/landing/mac-glass.webp";
import recordPicture from "@/components/landing/mac-record.webp";
import startMenuPicture from "@/components/landing/mac-start-menu.webp";
import { SitePage } from "@/components/landing/SiteShell";
import { MAC_DOWNLOAD, MAC_INTEL_DOWNLOAD, MAIN_BUTTON, SECTION_HEADING, TEXT_LINK } from "@/components/landing/parts";

// This is the website's page about the Mac app. The app's own first screen is page.mac.tsx, beside it.
export const metadata: Metadata = {
  title: "Teleprompter for Mac",
  description:
    "A free teleprompter app for the Mac. It opens your script from the camera notch, follows your voice, and works with Claude and other agents through MCP.",
};

const WAYS = [
  { name: "Island", text: "Opens from the camera notch, above your other apps. It can hide from screen sharing, if the app you share with respects that. On a Mac without a notch it sits at the top of the screen." },
  { name: "Full screen", text: "Fills the display with large lines." },
  { name: "Glass teleprompter", text: "Fills the display with mirrored text, so it reads the right way round in the glass." },
];

const HANDS_FREE = [
  { name: "Follow my voice", text: "Speak and the script moves with you. Stop and it waits. Turn it off and the script scrolls at a steady speed." },
  { name: "Finish in", text: "Choose how long you want to talk, and ReadScript sets the speed." },
  { name: "Keys from any app", text: "⌃⇧Space starts and pauses. ⌃⇧− slows down and ⌃⇧= speeds up. ⌃⇧[ and ⌃⇧] jump between sections." },
  { name: "Your phone as a remote", text: "Scan a code in Settings, then start, pause and steer the script from your phone." },
  { name: "Clicker or foot pedal", text: "Turn it on in Settings. Next starts and pauses the script, and back goes back." },
];

function Points({ items, className = "" }: { items: { name: string; text: string }[]; className?: string }) {
  return (
    <dl className={className}>
      {items.map(({ name, text }) => (
        <div key={name} className="border-t border-white/10 py-5">
          <dt className="font-medium">{name}</dt>
          <dd className="mt-1 max-w-[520px] leading-relaxed text-[#b7b8c1]">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function MacPage() {
  return (
    <SitePage
      path="/mac"
      title="ReadScript for Mac"
      intro="A full app for your scripts. It opens them beside the camera, above your other apps, and can follow your voice."
    >
      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <a href={MAC_DOWNLOAD} className={MAIN_BUTTON}>
          Download for Mac
        </a>
        <p className="text-sm text-[#a1a1aa]">
          Free. Apple silicon, macOS 13 or later.{" "}
          <a href={MAC_INTEL_DOWNLOAD} className={`${TEXT_LINK} whitespace-nowrap`}>
            Intel version
          </a>
          , not tested on an Intel Mac yet
        </p>
      </div>
      <p className="mt-4 max-w-[600px] text-sm leading-relaxed text-[#a1a1aa]">
        macOS blocks the app the first time, because it isn’t signed with an Apple certificate yet.{" "}
        <Link href="/help#install-mac" className={`${TEXT_LINK} whitespace-nowrap`}>
          How to open it
        </Link>
      </p>

      <Image
        src={appPicture}
        alt="The ReadScript window with a script in it, and above it the Island showing the line being read"
        unoptimized
        preload
        sizes="(min-width: 958px) 926px, 100vw"
        className="mt-[clamp(32px,5vw,48px)] h-auto w-full rounded-2xl border border-white/15"
      />

      <section aria-labelledby="ways" className="mt-[clamp(64px,9vw,104px)] grid items-start gap-x-12 gap-y-8 md:grid-cols-[1fr_400px]">
        <div>
          <h2 id="ways" className={SECTION_HEADING}>
            Three ways to read
          </h2>
          <Points items={WAYS} className="mt-6" />
        </div>
        <Image
          src={startMenuPicture}
          alt="The Start menu: Island, Full screen, Glass teleprompter, Follow my voice, Record video, and Finish in 0:20"
          unoptimized
          className="h-auto w-full rounded-2xl border border-white/15"
        />
        <div className="grid gap-6 md:col-span-2 md:grid-cols-2">
          <Image src={fullPicture} alt="A script on the full screen" unoptimized className="h-auto w-full rounded-2xl border border-white/15" />
          <Image src={glassPicture} alt="The same script mirrored for a glass teleprompter" unoptimized className="h-auto w-full rounded-2xl border border-white/15" />
        </div>
      </section>

      <section aria-labelledby="agents" className="mt-[clamp(56px,8vw,88px)]">
        <h2 id="agents" className={SECTION_HEADING}>
          Claude and other agents
        </h2>
        <p className="mt-4 max-w-[600px] leading-relaxed text-[#b7b8c1]">
          The app has its own MCP server. Turn it on in Settings, and Claude, Codex or another agent on your Mac can read
          your scripts, write new ones and put one on the screen. It cannot delete any. What it reads goes to the company
          that runs it.{" "}
          <Link href="/help#ai-apps" className={TEXT_LINK}>
            Connect Claude or Codex
          </Link>
        </p>
        <div className="mt-8">
          <ClaudeAtWork />
        </div>
      </section>

      <section aria-labelledby="hands-free" className="mt-[clamp(56px,8vw,88px)]">
        <h2 id="hands-free" className={SECTION_HEADING}>
          Hands free
        </h2>
        <Points items={HANDS_FREE} className="mt-6 grid gap-x-12 md:grid-cols-2" />
      </section>

      <section aria-labelledby="video" className="mt-[clamp(56px,8vw,88px)] grid items-start gap-x-12 gap-y-8 md:grid-cols-[1fr_400px]">
        <div>
          <h2 id="video" className={SECTION_HEADING}>
            Record while you read
          </h2>
          <p className="mt-4 max-w-[600px] leading-relaxed text-[#b7b8c1]">
            Turn on Record video, check yourself in the preview and press the red button. The video ends with the script and
            is saved in your Movies folder. It has your voice, and the script does not show in it.
          </p>
        </div>
        <div className="flex aspect-2/1 justify-center rounded-2xl border border-white/15 bg-linear-to-b from-[#26262c] to-[#0d0d10]">
          <Image src={recordPicture} alt="The Island with the script, and a red dot while the video records" unoptimized className="h-auto w-[92%] self-start" />
        </div>
      </section>

      <section aria-labelledby="private" className="mt-[clamp(56px,8vw,88px)]">
        <h2 id="private" className={SECTION_HEADING}>
          Your scripts stay on your Mac
        </h2>
        <p className="mt-4 max-w-[600px] leading-relaxed text-[#b7b8c1]">
          There is no account and no ReadScript server. Your Mac recognises your voice when it supports your language.
          Otherwise macOS sends the audio to Apple.{" "}
          <Link href="/privacy" className={TEXT_LINK}>
            What leaves your computer
          </Link>
        </p>
      </section>
    </SitePage>
  );
}
