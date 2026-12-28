import { Plus } from "lucide-react";
import Link from "next/link";

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-white/10">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-white hover:text-[#c4b5fd] [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden size={16} className="shrink-0 text-[#a1a1aa] group-open:rotate-45" />
      </summary>
      <div className="space-y-2 pb-5 leading-relaxed text-[#b7b8c1] [&_a]:text-[#c4b5fd] [&_a]:underline [&_a]:underline-offset-4">
        {children}
      </div>
    </details>
  );
}

export function Questions() {
  return (
    <section aria-label="Frequently asked questions" className="mx-auto my-[clamp(56px,8vw,96px)] w-[calc(100%-2rem)] max-w-[640px] border-t border-white/10 text-sm">
      <Question title="How is the Mac app different?">
        <p>
          The web app scrolls at a speed you set. The Mac app can follow your voice,
          pause when you pause, and show your script beside the camera.
        </p>
        <p>
          You’ll need Apple silicon and macOS 13 or later. Open the downloaded DMG and
          drag ReadScript to Applications. The app is unsigned.{" "}
          <Link href="/help#install-mac">First launch instructions</Link>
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
    </section>
  );
}
