import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { SITE } from "@/lib/site";
import "./globals.css";
import shareImage from "./share.png";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  // Used for a few words only, so it can wait until a page needs it.
  preload: false,
});

const ANALYTICS_ID = "G-4XW8E125GQ";

export const metadata: Metadata = {
  title: {
    default: "Free Online Teleprompter for Browser and Mac | ReadScript",
    template: "%s | ReadScript",
  },
  description:
    "Read your script beside the camera. A free teleprompter for your browser with no account, and a Mac app that follows your voice from the notch.",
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
  // "./" is each page's own address, so a new page gets the right one without setting it.
  alternates: { canonical: "./" },
  // Shared links take their title and text from the page.
  openGraph: {
    url: "./",
    siteName: "ReadScript",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: shareImage.src,
        width: shareImage.width,
        height: shareImage.height,
        alt: "ReadScript, a free teleprompter for browser and Mac, with the current line highlighted.",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  metadataBase: SITE,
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
