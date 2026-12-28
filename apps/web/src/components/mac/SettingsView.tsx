"use client";

import { useEffect, useState, type ReactNode } from "react";
import { setSettings, useSettings } from "@/lib/mac/settings";
import { Toggle } from "./Toggle";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex h-12 items-center justify-between text-[15px]">
      <span>{label}</span>
      {children}
    </div>
  );
}

export function SettingsView() {
  const settings = useSettings();
  const [openAtLogin, setOpenAtLogin] = useState(false);

  useEffect(() => {
    window.readscript.loginItem.get().then(setOpenAtLogin);
  }, []);

  return (
    <main className="h-screen bg-[#0C0C0E] px-10 pt-16">
      <div className="absolute inset-x-0 top-0 h-[52px] [-webkit-app-region:drag]" />
      <Row label="Text size">
        <input
          type="range"
          aria-label="Text size"
          min={0.8}
          max={1.5}
          step={0.05}
          value={settings.textScale}
          onChange={(event) => setSettings({ textScale: Number(event.target.value) })}
          className="w-[180px] accent-white"
        />
      </Row>
      <Row label="Countdown">
        <Toggle label="Countdown" on={settings.countdown} onChange={(countdown) => setSettings({ countdown })} />
      </Row>
      <Row label="Clicker or foot pedal">
        <Toggle label="Clicker or foot pedal" on={settings.clicker} onChange={(clicker) => setSettings({ clicker })} />
      </Row>
      <Row label="Open at login">
        <Toggle
          label="Open at login"
          on={openAtLogin}
          onChange={(on) => window.readscript.loginItem.set(on).then(setOpenAtLogin)}
        />
      </Row>
      <p className="mt-4 text-[13px] leading-normal text-[#9C9CA5]">
        If you share your whole screen, others can see your script.
      </p>
    </main>
  );
}
