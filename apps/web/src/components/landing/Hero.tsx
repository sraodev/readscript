import Link from "next/link";
import { NavBar } from "./NavBar";
import { IslandScript } from "./ScriptDemo";
import { BUTTON_LARGE, Dot, MAC_DOWNLOAD, WEB_APP, Wrap } from "./parts";

export function Hero() {
  return (
    <header className="site-sheet site-sheet-pin bg-site-ink pb-8">
      <Wrap>
        <NavBar />

        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-10 pt-[clamp(48px,7vw,96px)]">
          <h1 className="flex-[999_1_520px] text-[clamp(52px,9vw,132px)] leading-[0.96] font-medium tracking-[-0.04em]">
            <span className="site-enter block">Look up.</span>
            <span className="site-enter block [animation-delay:90ms]">
              Keep reading
              <Dot />
            </span>
          </h1>
          <div className="site-enter flex max-w-[400px] flex-[1_1_360px] flex-col gap-6 pb-2.5 [animation-delay:180ms]">
            <p className="text-lg leading-[1.55] text-site-cream-2">
              ReadScript is a teleprompter for your browser and your Mac. Your script sits beside the camera and
              moves at your pace.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={WEB_APP} className={`${BUTTON_LARGE} bg-site-cream text-site-ink`}>
                Open web app
              </Link>
              <a href={MAC_DOWNLOAD} className={`${BUTTON_LARGE} border border-site-cream/12 bg-site-ink-3 text-site-cream`}>
                Download for Mac
              </a>
            </div>
            <p className="text-sm text-site-cream-3">Free, with no account</p>
          </div>
        </div>

        {/* The top of a MacBook screen, with the Mac app's Island open under the camera. */}
        <figure className="site-enter relative mt-[clamp(40px,5vw,72px)] flex h-[clamp(220px,22vw,320px)] justify-center overflow-hidden rounded-t-[28px] border border-b-0 border-site-cream/14 bg-linear-to-b from-site-ink-3 to-[#161513] [animation-delay:270ms]">
          <div
            role="img"
            aria-label="A script under the camera of a MacBook, with the words already spoken dimmed"
            className="w-[min(700px,90%)] self-start rounded-b-[30px] bg-black px-[clamp(16px,3vw,36px)] pt-3.5 pb-6 text-center"
          >
            <div className="mx-auto mb-5 size-[9px] rounded-full border border-[#303033] bg-[#1d1d1f]" />
            <IslandScript />
          </div>
          <figcaption className="absolute bottom-12 left-[clamp(16px,3vw,32px)] text-sm text-site-cream-3">
            The Island in ReadScript for Mac
          </figcaption>
        </figure>
      </Wrap>
    </header>
  );
}
