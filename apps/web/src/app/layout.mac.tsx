import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./mac.css";

// The Mac app's own root layout: the same typeface as the website, without its analytics.
const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = { title: "ReadScript" };

export default function MacLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} antialiased`}>{children}</body>
    </html>
  );
}
