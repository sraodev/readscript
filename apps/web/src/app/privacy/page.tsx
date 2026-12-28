import type { Metadata } from "next";
import { SitePage } from "@/components/landing/SiteShell";
import { readGuide } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Your scripts stay in your browser or on your Mac. See everything that leaves your computer, and where it goes.",
};

const GUIDE = readGuide("privacy");

export default function PrivacyPage() {
  return (
    <SitePage path="/privacy" title={GUIDE.title}>
      <div className="guide mt-4 max-w-[720px]" dangerouslySetInnerHTML={{ __html: GUIDE.html }} />
    </SitePage>
  );
}
