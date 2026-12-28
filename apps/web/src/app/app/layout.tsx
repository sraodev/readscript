import type { Metadata } from "next";

// The page itself runs in the browser, and only a server component can set the page's details.
export const metadata: Metadata = {
  title: "Online Teleprompter, No Account Needed",
  description:
    "Type, paste or import a script and read it in your browser. Set the speed and text size, or mirror it for teleprompter glass. No account needed.",
};

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
