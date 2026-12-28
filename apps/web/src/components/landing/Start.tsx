import Link from "next/link";
import { BUTTON_LARGE, Dot, MAC_DOWNLOAD, Sheet, WEB_APP, Wrap } from "./parts";

export function Start() {
  return (
    <Sheet tone="raised" labelledBy="start-title" className="pt-[clamp(72px,9vw,128px)] pb-[clamp(104px,11vw,160px)]">
      <Wrap className="flex flex-wrap items-end justify-between gap-x-16 gap-y-8">
        <h2
          id="start-title"
          className="site-rise flex-[999_1_480px] text-[clamp(48px,8vw,120px)] leading-[0.98] font-medium tracking-[-0.04em]"
        >
          Start reading
          <Dot />
        </h2>
        <div className="flex max-w-[400px] flex-[1_1_360px] flex-col gap-6 pb-2.5">
          <p className="text-lg leading-[1.55] text-site-cream-2">Free, with no account. Your scripts stay in your browser or on your Mac.</p>
          <div className="flex flex-wrap gap-3">
            <Link href={WEB_APP} className={`${BUTTON_LARGE} bg-site-cream text-site-ink`}>
              Open web app
            </Link>
            <a href={MAC_DOWNLOAD} className={`${BUTTON_LARGE} border border-site-cream/12 bg-site-ink-3 text-site-cream`}>
              Download for Mac
            </a>
          </div>
        </div>
      </Wrap>
    </Sheet>
  );
}
