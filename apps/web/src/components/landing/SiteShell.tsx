import { Github } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ReadScriptLogo } from "@/components/ReadScriptLogo";
import { SOURCE_CODE } from "@/lib/site";
import { HOME_COLUMN, WEB_APP } from "./parts";

const PAGES = [
  { href: "/features", label: "Features" },
  { href: "/mac", label: "Mac app" },
  { href: "/help", label: "Help" },
];

const COLUMN = "mx-auto w-full max-w-[958px] px-4";
const PAGE_LINK = "flex h-11 items-center hover:text-white aria-[current=page]:text-white";

interface SiteShellProps {
  /** The address of the page, so the menu can mark it. */
  path?: string;
  children: ReactNode;
}

/** The menu above and the footer below every page of the website. */
export function SiteShell({ path, children }: SiteShellProps) {
  // On the home page the menu stays in view, over the reader first, which has its own button below.
  // Where the links would not fit beside the logo, only the footer has them.
  const home = path === "/";

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#07070a] font-sans text-white">
      <header className={home ? "scroll-menu fixed inset-x-0 top-0 z-30" : undefined}>
        <div className={`${home ? `${HOME_COLUMN} gap-x-4` : `${COLUMN} flex-wrap gap-x-8`} flex items-center justify-between pt-3 sm:h-16 sm:pt-0`}>
          <Link href="/" aria-label="ReadScript home" className="flex h-11 items-center">
            <ReadScriptLogo compact />
          </Link>
          <nav
            aria-label="Main"
            className={`flex text-sm text-[#b7b8c1] ${home ? "gap-x-4 whitespace-nowrap max-[359px]:hidden sm:ml-auto sm:gap-x-7 sm:pr-3" : "order-last w-full gap-x-7 sm:order-none sm:mr-auto sm:w-auto"}`}
          >
            {PAGES.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={href === path ? "page" : undefined} className={PAGE_LINK}>
                {label}
              </Link>
            ))}
          </nav>
          {home ? (
            <div className="flex items-center gap-x-5 text-sm max-sm:hidden">
              <a href={SOURCE_CODE} className={`${PAGE_LINK} gap-2 text-[#b7b8c1]`}>
                <Github aria-hidden size={16} />
                GitHub
              </a>
              <Link href={WEB_APP} className="glass flex h-9 items-center rounded-[10px] px-3.5 font-medium">
                Open web app
              </Link>
            </div>
          ) : (
            <Link href={WEB_APP} className="flex h-9 items-center rounded-[9px] bg-white px-3.5 text-sm font-semibold text-[#101114] hover:bg-[#f0ecff]">
              Open web app
            </Link>
          )}
        </div>
      </header>

      {children}

      <footer className="border-t border-white/10">
        <div className={`${home ? HOME_COLUMN : COLUMN} flex flex-wrap items-center justify-between gap-x-8 py-5 text-sm text-[#a1a1aa]`}>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 sm:gap-x-7">
            {[...PAGES, { href: "/privacy", label: "Privacy" }].map(({ href, label }) => (
              <Link key={href} href={href} aria-current={href === path ? "page" : undefined} className={PAGE_LINK}>
                {label}
              </Link>
            ))}
            <a href={`${SOURCE_CODE}/blob/main/SECURITY.md`} className={PAGE_LINK}>
              Security
            </a>
            <a href={SOURCE_CODE} className={PAGE_LINK}>
              GitHub
            </a>
          </nav>
          <p>
            © {new Date().getFullYear()} ReadScript,{" "}
            <a href={`${SOURCE_CODE}/blob/main/LICENSE`} className="underline underline-offset-4 hover:text-white">
              MIT licence
            </a>
            . Made in India
          </p>
        </div>
      </footer>
    </div>
  );
}

interface SitePageProps {
  path?: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}

/** Any page except the home page: its title, a line about it, then the content. */
export function SitePage({ path, title, intro, children }: SitePageProps) {
  return (
    <SiteShell path={path}>
      <main className={`${COLUMN} flex-1 pt-[clamp(36px,6vw,72px)] pb-[clamp(64px,9vw,112px)]`}>
        <h1 className="text-[clamp(38px,6vw,60px)] leading-[1.05] font-medium tracking-[-0.04em] text-balance">{title}</h1>
        {intro && <p className="mt-4 max-w-[600px] text-lg leading-relaxed text-pretty text-[#b7b8c1]">{intro}</p>}
        {children}
      </main>
    </SiteShell>
  );
}
