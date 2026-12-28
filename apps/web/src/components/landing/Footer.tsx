import Link from "next/link";
import { SECTION_LINKS } from "./NavBar";
import { Wordmark, Wrap } from "./parts";

export function Footer() {
  return (
    <footer className="relative -mt-8 rounded-t-[32px] border-t border-site-cream/10 bg-site-ink-2 pt-12 pb-10 text-[15px] text-site-cream-2">
      <Wrap className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <Link href="/">
          <Wordmark />
        </Link>
        <nav aria-label="Sections" className="flex flex-wrap gap-x-8 gap-y-2">
          {SECTION_LINKS.map(({ href, label }) => (
            <a key={href} href={href} className="transition-colors hover:text-site-cream">
              {label}
            </a>
          ))}
        </nav>
        <span className="text-site-cream-3">© {new Date().getFullYear()} ReadScript. Made in India</span>
      </Wrap>
    </footer>
  );
}
