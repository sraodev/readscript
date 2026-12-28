"use client";

import { useState } from "react";
import ScriptEditor from "@/components/ScriptEditor";
import TeleprompterView from "@/components/TeleprompterView";

export default function EditorPage() {
  const [mode, setMode] = useState<"editor" | "teleprompter">("editor");

  if (mode === "teleprompter") {
    return (
      <TeleprompterView
        onExit={() => {
          setMode("editor");
        }}
      />
    );
  }

  return (
    <ScriptEditor
      onStart={() => {
        document.documentElement.requestFullscreen?.().catch(() => {});
        setMode("teleprompter");
      }}
    />
  );
}
