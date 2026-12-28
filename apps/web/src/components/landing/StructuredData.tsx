import { SITE, SOURCE_CODE } from "@/lib/site";
import { MAC_DOWNLOAD, WEB_APP } from "./parts";

const PUBLISHER = { "@id": new URL("/#publisher", SITE).href };
const FREE = { "@type": "Offer", price: 0, priceCurrency: "USD" };

const DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      ...PUBLISHER,
      name: "ReadScript",
      url: SITE.href,
      logo: new URL("/icon.svg", SITE).href,
      sameAs: [SOURCE_CODE],
    },
    { "@type": "WebSite", name: "ReadScript", url: SITE.href, publisher: PUBLISHER },
    {
      "@type": "WebApplication",
      name: "ReadScript",
      description: "A teleprompter that runs in your browser and scrolls your script at the speed you set.",
      url: new URL(WEB_APP, SITE).href,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      offers: FREE,
      publisher: PUBLISHER,
    },
    {
      "@type": "SoftwareApplication",
      name: "ReadScript for Mac",
      description: "A teleprompter for the Mac that follows your voice, opens from the camera notch, and has an MCP server for Claude and other agents.",
      url: new URL("/mac", SITE).href,
      downloadUrl: MAC_DOWNLOAD,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "macOS 13 or later",
      processorRequirements: "Apple silicon or Intel",
      offers: FREE,
      publisher: PUBLISHER,
    },
  ],
};

/** Tells search engines and AI assistants what ReadScript is, in the schema.org vocabulary. Nothing shows on the page. */
export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(DATA).replace(/</g, "\\u003c") }}
    />
  );
}
