import Link from "next/link";
import { WebScript } from "./ScriptDemo";
import { BUTTON_SMALL, Heading, MAC_DOWNLOAD, Sheet, WEB_APP, Wrap } from "./parts";

const CARD = "site-rise flex min-w-0 flex-col rounded-[20px] border border-site-cream/10 px-4 pt-4 pb-6";
const CARD_BUTTON = `${BUTTON_SMALL} bg-site-cream text-site-ink`;

export function Apps() {
  return (
    <Sheet id="apps" tone="raised" drift labelledBy="apps-title" className="pt-[clamp(64px,8vw,112px)] pb-[clamp(96px,10vw,144px)]">
      <Wrap>
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-4">
          <Heading id="apps-title" className="flex-[999_1_480px]">
            Web, Mac, and soon Android
          </Heading>
          <p className="max-w-[360px] flex-[1_1_280px] pb-2 text-[17px] text-site-cream-2">
            Use it on the screen you record with
          </p>
        </div>

        <div className="mt-[clamp(32px,4vw,56px)] flex flex-wrap gap-4">
          <article className={`${CARD} flex-[5_1_340px] bg-site-ink-3`}>
            <div
              role="img"
              aria-label="The web app in a browser window, with the line being read brighter than the lines around it"
              className="flex h-[260px] flex-col overflow-hidden rounded-xl bg-site-ink"
            >
              <div className="flex items-center gap-1.5 border-b border-site-cream/10 px-3.5 py-[11px]">
                <span className="size-[9px] rounded-full bg-[#3a3733]" />
                <span className="size-[9px] rounded-full bg-[#3a3733]" />
                <span className="size-[9px] rounded-full bg-[#3a3733]" />
                <span className="ml-2.5 font-mono text-[11px] text-site-cream-3">readscript.pages.dev/app</span>
              </div>
              <div className="flex flex-1 flex-col justify-center gap-3 px-5 text-center">
                <WebScript />
              </div>
            </div>
            <div className="flex flex-col gap-2 px-2 pt-6">
              <h3 className="text-2xl font-medium tracking-[-0.02em]">Web app</h3>
              <p className="text-site-cream-2">Opens in any browser, with nothing to install</p>
              <div className="pt-4">
                <Link href={WEB_APP} className={CARD_BUTTON}>
                  Open web app
                </Link>
              </div>
            </div>
          </article>

          {/* #mac is where links to the Mac download have pointed since the app shipped. */}
          <article id="mac" className={`${CARD} flex-[5_1_340px] scroll-mt-6 bg-site-ink-3`}>
            <div
              role="img"
              aria-label="The Mac app: a window that holds your scripts, and above it the Island, where the script opens out of the camera notch"
              className="flex h-[260px] flex-col items-center overflow-hidden rounded-xl bg-linear-to-b from-[#34312d] to-[#1c1a18]"
            >
              <div className="w-[84%] flex-none rounded-b-[18px] bg-black px-3 pt-2.5 pb-3.5 text-center">
                <div className="mx-auto mb-2.5 size-1.5 rounded-full border border-[#303033] bg-[#1d1d1f]" />
                <div className="text-sm leading-normal font-medium text-white sm:text-[15px]">
                  <span className="text-[#83838c]">Thank you for being</span> here tonight.
                </div>
                <div className="text-[13px] leading-normal text-[#83838c]">I want to talk about what happens</div>
              </div>
              {/* The script window, in the Mac app's own colours. It runs off the bottom edge. */}
              <div className="mt-5 flex min-h-0 w-[86%] flex-1 overflow-hidden rounded-t-[10px] border border-b-0 border-white/10 bg-[#0c0c0e]">
                <div className="flex w-[104px] flex-none flex-col gap-0.5 bg-[#131316] px-1.5 pt-3 text-xs">
                  <div className="mb-2 flex gap-1 px-1.5">
                    <span className="size-[7px] rounded-full bg-[#3a3a40]" />
                    <span className="size-[7px] rounded-full bg-[#3a3a40]" />
                    <span className="size-[7px] rounded-full bg-[#3a3a40]" />
                  </div>
                  <div className="truncate rounded-md bg-white/[0.08] px-1.5 py-1 font-medium text-[#f4f4f6]">Opening talk</div>
                  <div className="truncate px-1.5 py-1 text-[#9c9ca5]">Team update</div>
                  <div className="truncate px-1.5 py-1 text-[#9c9ca5]">Lesson two</div>
                </div>
                <div className="min-w-0 flex-1 px-4 pt-2.5">
                  <div className="flex justify-end">
                    <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0c0c0e]">Start</span>
                  </div>
                  <div className="mt-1.5 text-[15px] font-semibold text-[#f4f4f6]">Opening talk</div>
                  <div className="mt-1 text-xs leading-[1.6] text-[#9c9ca5]">
                    Good evening, everyone. Thank you for being here tonight. I want to talk about what happens before you speak.
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 px-2 pt-6">
              <h3 className="text-2xl font-medium tracking-[-0.02em]">Mac app</h3>
              <p className="text-site-cream-2">
                A full app for your scripts, with three ways to read: the Island, full screen or teleprompter glass
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-4">
                <a href={MAC_DOWNLOAD} className={CARD_BUTTON}>
                  Download for Mac
                </a>
                <span className="text-sm text-site-cream-2">Apple silicon, macOS 13 or later</span>
              </div>
            </div>
          </article>

          <article className={`${CARD} flex-[3_1_230px]`}>
            <div role="img" aria-label="A phone showing a script" className="flex h-[260px] items-center justify-center">
              <div className="flex h-[236px] w-[136px] flex-col justify-center gap-2 rounded-3xl border-4 border-[#2b2824] bg-site-ink px-2 text-center">
                <div className="text-[11px] text-[#6e685f]">Thank you for being</div>
                <div className="text-[13px] font-medium text-white">here tonight.</div>
                <div className="text-[11px] text-[#6e685f]">I want to talk about</div>
              </div>
            </div>
            <div className="flex flex-col gap-2 px-2 pt-6">
              <h3 className="text-2xl font-medium tracking-[-0.02em]">Android</h3>
              <p className="text-site-cream-2">Coming soon</p>
            </div>
          </article>
        </div>

        <p className="mt-6 max-w-[680px] text-sm text-site-cream-3">
          Opening the Mac app for the first time: macOS blocks it, because it isn’t signed with an Apple certificate
          yet. To allow it, open System Settings, choose Privacy &amp; Security, then Open Anyway.
        </p>
      </Wrap>
    </Sheet>
  );
}
