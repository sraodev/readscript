import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/landing/SiteShell";
import { TEXT_LINK } from "@/components/landing/parts";

export const metadata: Metadata = { title: "Page not found", alternates: { canonical: null } };

export default function NotFound() {
  return (
    <SitePage
      title="This page doesn’t exist"
      intro={
        <>
          The address may have changed. Start again from the{" "}
          <Link href="/" className={TEXT_LINK}>
            home page
          </Link>
          .
        </>
      }
    />
  );
}
