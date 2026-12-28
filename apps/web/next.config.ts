import type { NextConfig } from "next";

// "npm run build:mac" builds only the Mac app's screens (files named *.mac.tsx) into out-mac/.
// The website build ignores those files, and the Mac build ignores the website's pages.
const mac = process.env.READSCRIPT_TARGET === "mac";

const nextConfig: NextConfig = {
  output: "export",
  ...(mac && { pageExtensions: ["mac.tsx"], distDir: "out-mac" }),
};

export default nextConfig;
