import type { Metadata } from "next";
import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import recordPicture from "@/components/landing/mac-record.webp";
import { SitePage } from "@/components/landing/SiteShell";
import { SECTION_HEADING, TEXT_LINK, WEB_APP } from "@/components/landing/parts";

export const metadata: Metadata = {
  title: "Teleprompter Features",
  description:
    "Line breaks where you pause, voice following, mirrored text for teleprompter glass, and import from PDF, Word and Google Docs. Compare the web app and the Mac app.",
};

const PANEL = "flex h-[232px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black px-5 text-center";

const FEATURES = [
  {
    name: "Claude writes it into the app",
    text: "In the Mac app, Claude, Codex or another agent can put a script in your list, through MCP.",
    picture: (
      <div role="img" aria-label="A request to Claude for a birthday toast, and its answer that the script is saved in ReadScript" className={`${PANEL} gap-4`}>
        <p className="ml-auto max-w-[300px] rounded-[18px] bg-white/10 px-4 py-2.5 text-left leading-relaxed">
          Write a 30-second toast for Maya’s birthday and put it in ReadScript.
        </p>
        <p className="mr-auto max-w-[300px] text-left leading-relaxed text-[#b7b8c1]">
          <span className="block font-mono text-sm text-[#c4b5fd]">create_script</span>
          The toast is saved in ReadScript as “Maya’s Birthday Toast”.
        </p>
      </div>
    ),
  },
  {
    name: "Breaks lines where you pause",
    text: "Long lines end at sentences and clauses, where you would take a breath.",
    // What the app does with this sentence at this width.
    picture: (
      <div role="img" aria-label="One long paragraph, split into three short lines at the comma and the full stops" className={PANEL}>
        <p className="max-w-[340px] text-xs leading-relaxed text-[#a1a1aa]">
          By the time I reached the river, the bakeries were opening. I bought a loaf for breakfast.
        </p>
        <div className="my-4 h-px w-full max-w-[340px] bg-white/15" />
        <p className="text-lg leading-[1.7] text-[#a1a1aa] sm:text-xl sm:leading-[1.7]">
          By the time I reached the river,
          <br />
          <span className="font-medium text-white">the bakeries were opening.</span>
          <br />I bought a loaf for breakfast.
        </p>
      </div>
    ),
  },
  {
    name: "Follows your voice",
    text: "In the Mac app, speak and the script moves with you. Stop and it waits.",
    picture: (
      <div
        role="img"
        aria-label="A script under the camera notch of a Mac, with the words already spoken dimmed"
        className={`${PANEL} justify-start bg-linear-to-b from-[#26262c] to-[#0d0d10]`}
      >
        <div className="w-full max-w-[380px] rounded-b-[26px] bg-black px-4 pt-3 pb-6">
          <div className="mx-auto mb-5 size-2 rounded-full border border-white/15 bg-[#1d1d1f]" />
          <p className="text-lg leading-[1.7] sm:text-xl sm:leading-[1.7]">
            <span className="text-[#a1a1aa]">So I walked </span>
            <span className="font-medium text-white">across the city.</span>
          </p>
          <p className="text-base text-[#a1a1aa]">By the time I reached the river,</p>
        </div>
      </div>
    ),
  },
  {
    name: "Mirrors for teleprompter glass",
    text: "Flip the text, and it reads the right way round in the reflection.",
    picture: (
      <div role="img" aria-label="A line of script, and the same line mirrored" className={PANEL}>
        <p className="-scale-x-100 text-xl font-medium sm:text-2xl">So I walked across the city.</p>
        <div className="my-5 h-px w-full max-w-[340px] bg-white/15" />
        <p className="text-xl text-[#a1a1aa] sm:text-2xl">So I walked across the city.</p>
      </div>
    ),
  },
  {
    name: "Opens the script you have",
    text: "Drop in a file, paste a Google Docs link, or paste the text. Leftover formatting is cleaned up.",
    picture: (
      <ul className={`${PANEL} divide-y divide-white/10 text-[15px] text-[#b7b8c1]`}>
        {["PDF", "Word (.docx)", "Text", "Markdown", "Google Docs link"].map((kind) => (
          <li key={kind} className="w-full max-w-[340px] py-2">
            {kind}
          </li>
        ))}
      </ul>
    ),
  },
  {
    name: "Records you while you read",
    text: "In the Mac app, the video ends with the script and is saved in your Movies folder.",
    picture: (
      <div className={`${PANEL} justify-start bg-linear-to-b from-[#26262c] to-[#0d0d10] px-0`}>
        <Image src={recordPicture} alt="The Island with the script, and a red dot while the video records" unoptimized className="h-auto w-[92%]" />
      </div>
    ),
  },
];

const COMPARED: { does: string; web: boolean; mac: boolean }[] = [
  { does: "Scrolls at a speed you set", web: true, mac: true },
  { does: "Follows your voice", web: false, mac: true },
  { does: "Works with Claude and other agents, through MCP", web: false, mac: true },
  { does: "Sets the speed from how long you want to talk", web: false, mac: true },
  { does: "Opens beside the camera, above your other apps", web: false, mac: true },
  { does: "Fills the screen", web: true, mac: true },
  { does: "Mirrors the text for teleprompter glass", web: true, mac: true },
  { does: "Turns the text upside down", web: true, mac: true },
  { does: "Breaks long lines where you pause", web: true, mac: true },
  { does: "Opens PDF, Word, text, Markdown and Google Docs", web: true, mac: true },
  { does: "Counts you in", web: true, mac: true },
  { does: "Jumps between sections", web: true, mac: true },
  { does: "Changes the typeface and colours", web: true, mac: true },
  { does: "Exports the script as text", web: true, mac: true },
  { does: "Records you on video while you read", web: false, mac: true },
  { does: "Hides the Island from screen sharing, if the app you share with respects it", web: false, mac: true },
  { does: "Keeps scripts in folders, with a search", web: false, mac: true },
  { does: "Keys that work from any app", web: false, mac: true },
  { does: "Remote control from your phone", web: false, mac: true },
  { does: "Works with a clicker or foot pedal", web: false, mac: true },
];

function Has({ it }: { it: boolean }) {
  return (
    <td className="w-20 py-3 text-center sm:w-32">
      {it ? <Check aria-label="Yes" role="img" size={18} className="mx-auto text-[#c4b5fd]" /> : <span className="sr-only">No</span>}
    </td>
  );
}

export default function FeaturesPage() {
  return (
    <SitePage
      path="/features"
      title="Features"
      intro="ReadScript shows your script in short, large lines and moves it while you talk. It is free in your browser and on your Mac."
    >
      <div className="mt-[clamp(36px,5vw,56px)] grid gap-x-6 gap-y-10 md:grid-cols-2">
        {FEATURES.map(({ name, text, picture }) => (
          <section key={name}>
            {picture}
            <h2 className="mt-5 text-xl font-medium">{name}</h2>
            <p className="mt-1.5 max-w-[420px] leading-relaxed text-[#b7b8c1]">{text}</p>
          </section>
        ))}
      </div>

      <section aria-labelledby="compare" className="mt-[clamp(64px,9vw,104px)]">
        <h2 id="compare" className={SECTION_HEADING}>
          Web app or Mac app
        </h2>
        <table className="mt-6 w-full text-[15px]">
          <thead>
            <tr className="border-b border-white/15 text-sm">
              <td />
              <th scope="col" className="py-3 font-medium">
                <Link href={WEB_APP} className={TEXT_LINK}>
                  Web
                </Link>
              </th>
              <th scope="col" className="py-3 font-medium">
                <Link href="/mac" className={TEXT_LINK}>
                  Mac
                </Link>
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARED.map(({ does, web, mac }) => (
              <tr key={does} className="border-b border-white/10">
                <th scope="row" className="py-3 pr-4 text-left font-normal text-[#b7b8c1]">
                  {does}
                </th>
                <Has it={web} />
                <Has it={mac} />
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </SitePage>
  );
}
