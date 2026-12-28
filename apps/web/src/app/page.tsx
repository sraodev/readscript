import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { ScriptDemo } from "@/components/landing/ScriptDemo";
import { Questions } from "@/components/landing/Questions";
import { SiteShell } from "@/components/landing/SiteShell";
import { StructuredData } from "@/components/landing/StructuredData";
import { Headline, Tour } from "@/components/landing/Tour";
import { MAC_DOWNLOAD, WEB_APP } from "@/components/landing/parts";

/** The two ways to start. */
function Start() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium">
      <Link href={WEB_APP} className="flex h-11 items-center rounded-[9px] bg-white px-4 font-semibold text-[#101114] hover:bg-[#f0ecff]">
        Open web app
      </Link>
      <a href={MAC_DOWNLOAD} title="Apple silicon · macOS 13 or later · Unsigned build" className="flex h-11 items-center gap-2 hover:text-[#c4b5fd]">
        <svg aria-hidden className="size-[17px] fill-current" viewBox="0 0 24 24">
          <path d="M17.1 1.2c.1 1.3-.5 2.7-1.25 3.6-.8 1-2.15 1.74-3.47 1.63-.16-1.28.48-2.65 1.21-3.48.82-.95 2.25-1.67 3.51-1.75ZM21.3 17.46c-.48 1.14-.71 1.65-1.32 2.66-.86 1.39-2.06 3.14-3.54 3.16-1.34.01-1.69-.87-3.52-.85-1.83.01-2.21.87-3.56.85-1.48-.02-2.61-1.59-3.47-2.98C3.48 16.4 3.22 11.83 4.7 9.57c1.04-1.59 2.68-2.52 4.24-2.52 1.59 0 2.6.88 3.92.88 1.3 0 2.1-.88 3.9-.88 1.39 0 2.87.74 3.92 2.03-3.43 1.89-2.88 6.78.62 8.38Z" />
        </svg>
        Download for Mac
      </a>
    </div>
  );
}

export default function LandingPage() {
  return (
    <SiteShell path="/">
      <main className="flex-1">
        <StructuredData />
        <div className="flex h-svh min-h-[600px] flex-col">
          <ScriptDemo />
          <div className="flex flex-col items-center gap-x-8 gap-y-4 px-4 pt-4 pb-6 sm:px-6 md:flex-row md:justify-between">
            <h1 className="text-center text-lg font-medium text-balance">
              A free teleprompter for your browser and Mac
            </h1>
            <a href="#features" className="hidden h-11 items-center gap-1.5 text-sm text-[#b7b8c1] hover:text-white md:flex">
              What it does
              <ChevronDown aria-hidden size={16} />
            </a>
            <Start />
          </div>
        </div>
        <Tour />
        <Questions />
        <section aria-labelledby="start-title" className="flex flex-col items-center gap-9 px-4 pb-[clamp(88px,13vw,176px)] text-center">
          <Headline id="start-title">Now tell your own story</Headline>
          <Start />
        </section>
      </main>
    </SiteShell>
  );
}
