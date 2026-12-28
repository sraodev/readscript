"use client";

import { useState } from "react";
import { Teleprompter } from "@/components/TeleprompterView";
import { DEFAULT_SETTINGS } from "@/store";
import { VoiceDots } from "./VoiceDots";

const SCRIPT = `ReadScript.
Last night you wrote a script.
Today the camera is on,
and you keep looking down at it.
So put your words up here.
Paste them, or open a PDF.
They move while you talk,
and you can face the camera.
On a Mac, they follow your voice.
You stop, and they wait.
You go on, and so do they.
Claude can write them there too.
It is free, with no signup.
Now tell your own story.`;

/** The real reader, playing a short story about reading to a camera. */
export function ScriptDemo() {
  const [settings, setSettings] = useState({
    ...DEFAULT_SETTINGS,
    countdown: false,
    fontSize: 72,
    lineHeight: 1.3,
    marginX: 4,
    bgColor: "#07070a",
    textColor: "#ffffff",
  });

  return (
    <section aria-label="ReadScript, reading a script about itself" className="min-h-0 w-full flex-1">
      <Teleprompter
        content={SCRIPT}
        settings={settings}
        updateSettings={(changes) => setSettings((current) => ({ ...current, ...changes }))}
        backdrop={(line) => <VoiceDots line={line} />}
      />
    </section>
  );
}
