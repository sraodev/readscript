import type { CSSProperties, ReactNode } from "react";

export const WEB_APP = "/app";

// Always the newest release. The installer is published under the same file name each time.
export const MAC_DOWNLOAD = "https://github.com/sraodev/readscript-mac/releases/latest/download/ReadScript.dmg";
export const MAC_INTEL_DOWNLOAD = "https://github.com/sraodev/readscript-mac/releases/latest/download/ReadScript-Intel.dmg";

/** The one white button of a page. */
export const MAIN_BUTTON = "flex h-11 items-center rounded-full bg-white px-5 text-sm font-semibold whitespace-nowrap text-[#101114] hover:bg-[#e9e9ec]";

/** Every other button: a glass capsule. */
export const PILL = "glass-button h-11 gap-2 px-5 text-sm font-medium whitespace-nowrap";

/** A link inside a sentence. */
export const TEXT_LINK = "text-[#c4b5fd] underline underline-offset-4 hover:text-white";

/** The heading of a section on an inner page. */
export const SECTION_HEADING = "text-[clamp(24px,3.4vw,34px)] leading-tight font-medium tracking-[-0.03em]";

/** Where an item sits in its group, from 0 to 1, so the group can light up in order. */
export const at = (index: number, count: number) => ({ "--at": index / count }) as CSSProperties;

/** The width of the home page: menu, sections and footer share its edges. */
export const HOME_COLUMN = "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10";

/** A large heading on the home page. It ends with the red dot of the logo. */
export function Headline({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="overflow-clip pb-[0.12em] text-[clamp(38px,6.2vw,92px)] leading-[1.04] font-medium tracking-[-0.045em] text-balance">
      <span className="scroll-rise block">
        {children}
        <span className="text-[#ef3934]">.</span>
      </span>
    </h2>
  );
}
