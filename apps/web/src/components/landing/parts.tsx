import type { ReactNode } from "react";

export const WEB_APP = "/app";

// Always the newest release. The installer is published under the same file name each time.
export const MAC_DOWNLOAD = "https://github.com/sraodev/readscript-mac/releases/latest/download/ReadScript.dmg";

export const SOURCE_CODE = "https://github.com/sraodev/readscript";

const BUTTON = "inline-flex items-center rounded-[10px] font-medium transition-opacity hover:opacity-80";
export const BUTTON_LARGE = `${BUTTON} h-12 px-5`;
export const BUTTON_SMALL = `${BUTTON} h-11 px-[18px] text-[15px]`;

/** The page's column: one width and one side padding for every section. */
export function Wrap({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-[clamp(20px,4.5vw,64px)] ${className}`}>{children}</div>;
}

/** The red full stop that ends a headline. It scales with the text it follows. */
export function Dot({ className = "bg-site-accent" }: { className?: string }) {
  return <span aria-hidden className={`ml-[0.07em] inline-block size-[0.16em] rounded-full ${className}`} />;
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-[5px] text-lg font-medium tracking-[-0.01em] text-site-cream">
      ReadScript
      <span aria-hidden className="mt-[7px] size-[7px] rounded-full bg-site-accent" />
    </span>
  );
}

// Neighbouring sheets take different tones, so the edge shows where one slides over the other.
const TONES = {
  ink: "bg-site-ink",
  raised: "bg-site-ink-2",
};

interface SheetProps {
  id?: string;
  tone: keyof typeof TONES;
  /** Keeps moving slowly while the next sheet slides over it. */
  drift?: boolean;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}

/**
 * A section with rounded top corners that overlaps the one before it.
 * The id is on a wrapper that never moves: the section itself is shifted while it scrolls away,
 * and a link to a shifted section lands past its top edge.
 */
export function Sheet({ id, tone, drift = false, labelledBy, className = "", children }: SheetProps) {
  return (
    <div id={id} className="relative -mt-8">
      <section
        aria-labelledby={labelledBy}
        className={`rounded-t-[32px] border-t border-site-cream/10 ${TONES[tone]} ${drift ? "site-sheet" : ""} ${className}`}
      >
        {children}
      </section>
    </div>
  );
}

/** Section headline with the red full stop. */
export function Heading({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <h2 id={id} className={`text-[clamp(34px,5vw,72px)] leading-[1.02] font-medium tracking-[-0.035em] ${className}`}>
      {children}
      <Dot />
    </h2>
  );
}
