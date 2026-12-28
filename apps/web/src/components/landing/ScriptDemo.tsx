"use client";

import { useState } from "react";
import { Teleprompter } from "@/components/TeleprompterView";
import { DEFAULT_SETTINGS } from "@/store";

const SAMPLE = `I missed the last train home.
The next one was at five.
So I walked across the city.
By the time I reached the river,
the bakeries were opening.
I bought a loaf for breakfast.
It never made it home.`;

export function ScriptDemo() {
  const [settings, setSettings] = useState({
    ...DEFAULT_SETTINGS,
    countdown: false,
    fontSize: 27,
    lineHeight: 1.6,
    textColor: "#ffffff",
    scrollSpeed: 1,
  });

  return (
    <section
      aria-label="Teleprompter preview"
      className="h-[clamp(316px,46dvh,404px)] sm:h-[clamp(340px,54dvh,540px)] w-full max-w-[926px] overflow-hidden rounded-2xl border border-white/15 bg-black"
    >
      <Teleprompter
        content={SAMPLE}
        settings={settings}
        updateSettings={(changes) => setSettings((current) => ({ ...current, ...changes }))}
      />
    </section>
  );
}
