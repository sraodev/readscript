import { Plus } from "lucide-react";
import Link from "next/link";
import { SOURCE_CODE } from "@/lib/site";
import { Headline, HOME_COLUMN, MAC_INTEL_DOWNLOAD } from "./parts";

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-white/10">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 text-lg text-white hover:text-[#c4b5fd] [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden size={16} className="shrink-0 text-[#a1a1aa] group-open:rotate-45" />
      </summary>
      <div className="max-w-[600px] space-y-2 pb-6 leading-relaxed text-[#b7b8c1] [&_a]:text-[#c4b5fd] [&_a]:underline [&_a]:underline-offset-4">
        {children}
      </div>
    </details>
  );
}

export function Questions() {
  return (
    <section aria-labelledby="questions-title" className={`${HOME_COLUMN} grid items-start gap-x-12 gap-y-10 py-[clamp(80px,10vw,144px)] md:grid-cols-2`}>
      <Headline id="questions-title">Questions</Headline>
      <div className="border-t border-white/10">
        <Question title="How is the Mac app different?">
          <p>
            The web app scrolls at a speed you set. The Mac app can follow your voice,
            pause when you pause, and show your script beside the camera.
          </p>
          <p>
            You’ll need macOS 13 or later. The download is for Apple silicon. For an Intel
            Mac, get the <a href={MAC_INTEL_DOWNLOAD}>Intel version</a>. Open the DMG and
            drag ReadScript to Applications. The app is unsigned.{" "}
            <Link href="/help#install-mac">First launch instructions</Link>
          </p>
        </Question>
        <Question title="Is there an Android app?">
          <p>
            Not yet. It is planned, but nothing is built.{" "}
            <a href={`${SOURCE_CODE}/blob/main/ROADMAP.md`}>See the roadmap</a>
          </p>
        </Question>
        <Question title="How do I import a script?">
          <p>
            Paste text into the editor or drop in a PDF, DOCX, TXT or Markdown file.
            To import a Google Doc, select Google Docs and paste a link with “Anyone
            with the link” viewing access.
          </p>
        </Question>
        <Question title="Where are my scripts stored?">
          <p>
            Your scripts stay in this browser or on your Mac. They don’t sync between
            devices. Clearing site data removes the scripts you saved in your browser.
            The site uses Google Analytics to count visits.{" "}
            <Link href="/privacy">Privacy details</Link>
          </p>
        </Question>
      </div>
    </section>
  );
}
