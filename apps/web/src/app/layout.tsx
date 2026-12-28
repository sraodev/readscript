import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE = new URL("https://readscript.pages.dev");
const ANALYTICS_ID = "G-4XW8E125GQ";

export const metadata: Metadata = {
  title: "ReadScript, a teleprompter for your browser and your Mac",
  description:
    "A free teleprompter for your browser and your Mac. Your script sits beside the camera and moves at your pace. The Mac app follows your voice and can open from the notch as an Island.",
  keywords: [
    "teleprompter",
    "prompter",
    "speech",
    "presentation",
    "auto-scroll",
    "mirror mode",
    "smart line breaking",
    "free teleprompter",
    "browser teleprompter",
    "Mac teleprompter",
    "ReadScript",
  ],
  authors: [{ name: "ReadScript" }],
  openGraph: {
    title: "ReadScript, a teleprompter for your browser and your Mac",
    description:
      "A free teleprompter for your browser and your Mac. Your script sits beside the camera and moves at your pace.",
    url: SITE,
    siteName: "ReadScript",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "ReadScript, a teleprompter for your browser and your Mac",
    description:
      "A free teleprompter for your browser and your Mac. Your script sits beside the camera and moves at your pace.",
  },
  metadataBase: SITE,
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Counts visits on the project's own site only, not on local builds or other people's copies. */}
        <Script id="analytics" strategy="afterInteractive">
          {`
            if (location.hostname === '${SITE.hostname}') {
              const tag = document.createElement('script');
              tag.async = true;
              tag.src = 'https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}';
              document.head.append(tag);
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${ANALYTICS_ID}');
            }
          `}
        </Script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-black text-white antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
