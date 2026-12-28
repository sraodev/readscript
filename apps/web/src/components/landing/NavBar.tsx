import Link from "next/link";
import { BUTTON_SMALL, WEB_APP, Wordmark } from "./parts";

export const SECTION_LINKS = [
  { href: "#apps", label: "Apps" },
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#keys", label: "Shortcuts" },
];

export function NavBar() {
  return (
    <nav aria-label="Main" className="flex items-center justify-between gap-8 py-5">
      <Link href="/">
        <Wordmark />
      </Link>
      {/* Phones keep the logo and the button; the same links are in the footer. */}
      <div className="hidden gap-8 text-[15px] text-site-cream-2 sm:flex">
        {SECTION_LINKS.map(({ href, label }) => (
          <a key={href} href={href} className="transition-colors hover:text-site-cream">
            {label}
          </a>
        ))}
      </div>
      <Link href={WEB_APP} className={`${BUTTON_SMALL} bg-site-cream text-site-ink`}>
        Open web app
      </Link>
    </nav>
  );
}
