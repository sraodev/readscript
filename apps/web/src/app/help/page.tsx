import type { Metadata } from "next";
import { SitePage } from "@/components/landing/SiteShell";
import { SECTION_HEADING } from "@/components/landing/parts";
import { readGuide } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Help",
  description:
    "How to install ReadScript, import a script, read it in the web app or the Mac app, connect Claude, and every keyboard shortcut.",
};

const GUIDES = ["install", "web-app", "mac-app", "ai-apps"].map(readGuide);

export default function HelpPage() {
  return (
    <SitePage path="/help" title="Help">
      <div className="mt-[clamp(28px,4vw,44px)] grid gap-x-16 gap-y-12 md:grid-cols-[210px_1fr]">
        <nav aria-label="On this page" className="self-start text-sm md:sticky md:top-8">
          {GUIDES.map(({ id, title, sections }) => (
            <div key={id} className="mb-5">
              <a href={`#${id}`} className="block py-1 font-medium hover:text-[#c4b5fd]">
                {title}
              </a>
              {sections.map((section) => (
                <a key={section.id} href={`#${section.id}`} className="block py-1 text-[#a1a1aa] hover:text-white">
                  {section.text}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <div className="min-w-0 space-y-[clamp(56px,8vw,80px)]">
          {GUIDES.map(({ id, title, html }) => (
            <section key={id} aria-labelledby={id}>
              <h2 id={id} className={`scroll-mt-8 ${SECTION_HEADING}`}>
                {title}
              </h2>
              <div className="guide" dangerouslySetInnerHTML={{ __html: html }} />
            </section>
          ))}
        </div>
      </div>
    </SitePage>
  );
}
