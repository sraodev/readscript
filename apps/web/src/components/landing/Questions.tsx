import { Plus } from "lucide-react";
import { SOURCE_CODE } from "./parts";

const GUIDES = `${SOURCE_CODE}/blob/main/docs/user`;

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-white/10">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-[#cecdd7] hover:text-white [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden size={16} className="shrink-0 text-[#a1a1aa] group-open:rotate-45" />
      </summary>
      <div className="space-y-2 pb-5 leading-relaxed text-[#acabb8] [&_a]:text-[#c4b5fd] [&_a]:underline [&_a]:underline-offset-4">
        {children}
      </div>
    </details>
  );
}

export function Questions() {
  return (
    <section aria-label="Frequently asked questions" className="w-full max-w-[640px] border-t border-white/10 text-sm sm:mt-2">
      <Question title="How is the Mac app different?">
        <p>
          The web app scrolls at a speed you set. The Mac app can follow your voice,
          pause when you pause, and show your script beside the camera.
        </p>
        <p>
          You’ll need Apple silicon and macOS 13 or later. Open the downloaded DMG and
          drag ReadScript to Applications. The app is unsigned.{" "}
          <a href={`${GUIDES}/install.md`}>First launch instructions</a>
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
          <a href={`${GUIDES}/privacy.md`}>Privacy details</a>
        </p>
      </Question>
    </section>
  );
}
