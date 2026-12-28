import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/features", "/mac", "/help", "/privacy", "/app"].map((path) => ({ url: new URL(path, SITE).href }));
}
