import { ChevronDown, Github } from "lucide-react";
import Link from "next/link";
import { ScriptDemo } from "@/components/landing/ScriptDemo";
import { Questions } from "@/components/landing/Questions";
import { SiteShell } from "@/components/landing/SiteShell";
import { StructuredData } from "@/components/landing/StructuredData";
import { Tour } from "@/components/landing/Tour";
import { VoiceDots } from "@/components/landing/VoiceDots";
import { Headline, HOME_COLUMN, MAC_DOWNLOAD, TEXT_LINK, WEB_APP } from "@/components/landing/parts";
import { SOURCE_CODE } from "@/lib/site";

const GLASS_BUTTON = "glass flex h-11 items-center gap-2 rounded-[10px] px-4";

/** The ways to start. */
function Start({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-medium whitespace-nowrap">
      <Link href={WEB_APP} className="flex h-11 items-center rounded-[10px] bg-white px-4 font-semibold text-[#101114] hover:bg-[#f0ecff]">
        Open web app
      </Link>
      <a href={MAC_DOWNLOAD} title="Needs Apple silicon and macOS 13 or later. The build is unsigned." className={GLASS_BUTTON}>
        <svg aria-hidden className="size-[17px] fill-current" viewBox="0 0 24 24">
          <path d="M17.1 1.2c.1 1.3-.5 2.7-1.25 3.6-.8 1-2.15 1.74-3.47 1.63-.16-1.28.48-2.65 1.21-3.48.82-.95 2.25-1.67 3.51-1.75ZM21.3 17.46c-.48 1.14-.71 1.65-1.32 2.66-.86 1.39-2.06 3.14-3.54 3.16-1.34.01-1.69-.87-3.52-.85-1.83.01-2.21.87-3.56.85-1.48-.02-2.61-1.59-3.47-2.98C3.48 16.4 3.22 11.83 4.7 9.57c1.04-1.59 2.68-2.52 4.24-2.52 1.59 0 2.6.88 3.92.88 1.3 0 2.1-.88 3.9-.88 1.39 0 2.87.74 3.92 2.03-3.43 1.89-2.88 6.78.62 8.38Z" />
        </svg>
        Download for Mac
      </a>
      {children}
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
          <div className={`${HOME_COLUMN} flex flex-col items-center justify-between gap-x-8 gap-y-4 pt-4 pb-6 md:flex-row xl:grid xl:grid-cols-[1fr_auto_1fr]`}>
            <h1 className="text-center text-lg font-medium text-balance md:text-left">
              A free teleprompter for your browser and Mac
            </h1>
            <a href="#features" className="hidden h-11 items-center gap-1.5 text-sm text-[#b7b8c1] hover:text-white xl:flex">
              What it does
              <ChevronDown aria-hidden size={16} />
            </a>
            <div className="xl:justify-self-end">
              <Start>
                <a href={SOURCE_CODE} className={`${GLASS_BUTTON} max-sm:hidden`}>
                  <Github aria-hidden size={17} />
                  View the code
                </a>
              </Start>
            </div>
          </div>
        </div>
        <Tour />
        <Questions />
        {/* The dots lie flat here: they are waiting for your voice. */}
        <section aria-labelledby="start-title" className="relative overflow-clip pt-[clamp(40px,6vw,88px)] pb-[clamp(56px,7vw,104px)]">
          <VoiceDots line={null} />
          <div className="relative flex flex-col items-center gap-9 px-4 text-center">
            <Headline id="start-title">Now tell your own story</Headline>
            <Start />
          </div>
          <div className={`${HOME_COLUMN} relative mt-[clamp(72px,10vw,152px)] grid gap-4 text-lg text-[#b7b8c1] sm:gap-6 md:grid-cols-2`}>
            <div className="glass rounded-3xl p-6 sm:p-8">
              <h3 className="text-2xl font-medium tracking-[-0.02em] text-white">No account, no ReadScript server</h3>
              <p className="mt-2 mb-5 leading-relaxed text-pretty">Your scripts stay in your browser or on your Mac.</p>
              <Link href="/privacy" className={TEXT_LINK}>
                Privacy details
              </Link>
            </div>
            <div className="glass rounded-3xl p-6 sm:p-8">
              <h3 className="text-2xl font-medium tracking-[-0.02em] text-white">Open source</h3>
              <p className="mt-2 mb-5 leading-relaxed text-pretty">Read the code, change it, or run your own copy. MIT licence.</p>
              <a href={SOURCE_CODE} className={TEXT_LINK}>
                ReadScript on GitHub
              </a>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
