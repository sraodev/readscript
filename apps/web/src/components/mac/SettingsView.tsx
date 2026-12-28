"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { AiSetup, RemoteLink } from "@/lib/mac/bridge";
import { setSettings, useSettings } from "@/lib/mac/settings";
import type { FontFamily } from "@/store";
import { Toggle } from "./Toggle";

const TYPEFACES: { typeface: FontFamily; label: string; style?: string }[] = [
  { typeface: "sans", label: "Sans" },
  { typeface: "serif", label: "Serif", style: "Georgia" },
  { typeface: "mono", label: "Mono", style: "Menlo" },
];

const AI_SETUPS: { target: AiSetup; label: string }[] = [
  { target: "claude-code", label: "Claude Code" },
  { target: "codex", label: "Codex" },
  { target: "json", label: "Other apps" },
];

const NOTE = "text-[13px] leading-normal text-[#9C9CA5]";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex h-11 items-center justify-between text-[15px]">
      <span>{label}</span>
      {children}
    </div>
  );
}

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange(color: string): void }) {
  return (
    <input
      type="color"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-7 w-[42px] rounded-md border border-white/25 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-[5px] [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
    />
  );
}

const COPY_BUTTON = "h-9 text-[#F4F4F6] underline decoration-[#5C5C66] underline-offset-[5px]";

/** The code that connects a phone. Shown only while the remote is on. */
function RemoteCode() {
  const [remote, setRemote] = useState<RemoteLink | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.readscript.remote.link().then(setRemote);
  }, []);

  if (!remote) return null;
  if ("problem" in remote) {
    return (
      <p role="status" className={NOTE}>
        {remote.problem}
      </p>
    );
  }
  return (
    <div className="mt-1 mb-3 flex items-center gap-5">
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn by the app a moment ago */}
      <img src={remote.picture} alt="QR code with the link to the remote" className="size-[132px] rounded-lg" />
      <div>
        <p className={NOTE}>
          Scan this with your phone. It has to be on the same Wi-Fi as this Mac. The code changes when ReadScript restarts.
        </p>
        <button
          type="button"
          onClick={() => {
            window.readscript.remote.copyLink();
            setCopied(true);
          }}
          className={`mt-1 text-[15px] ${COPY_BUTTON}`}
        >
          {copied ? "Copied" : "Copy the link"}
        </button>
      </div>
    </div>
  );
}

export function SettingsView() {
  const settings = useSettings();
  const [openAtLogin, setOpenAtLogin] = useState(false);
  const [copied, setCopied] = useState<AiSetup | null>(null);

  useEffect(() => {
    window.readscript.loginItem.get().then(setOpenAtLogin);
  }, []);

  return (
    <main className="h-screen overflow-y-auto bg-[#0C0C0E] px-10 pt-14 pb-10">
      <div className="fixed inset-x-0 top-0 z-10 h-[52px] bg-[#0C0C0E] [-webkit-app-region:drag]" />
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
      <Row label="Typeface">
        <div role="radiogroup" aria-label="Typeface" className="-mr-3 flex">
          {TYPEFACES.map(({ typeface, label, style }) => (
            <button
              key={typeface}
              type="button"
              role="radio"
              aria-checked={settings.typeface === typeface}
              onClick={() => setSettings({ typeface })}
              style={{ fontFamily: style }}
              className={`h-9 rounded-lg px-3 ${
                settings.typeface === typeface ? "bg-white/[0.08] text-[#F4F4F6]" : "text-[#9C9CA5] hover:text-[#F4F4F6]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </Row>
      <Row label="Countdown">
        <Toggle label="Countdown" on={settings.countdown} onChange={(countdown) => setSettings({ countdown })} />
      </Row>
      <Row label="Clicker or foot pedal">
        <Toggle label="Clicker or foot pedal" on={settings.clicker} onChange={(clicker) => setSettings({ clicker })} />
      </Row>
      <Row label="Hide the Island from screen sharing">
        <Toggle
          label="Hide the Island from screen sharing"
          on={settings.hideIsland}
          onChange={(hideIsland) => setSettings({ hideIsland })}
        />
      </Row>
      {settings.hideIsland && (
        <p className={`-mt-1 mb-2 ${NOTE}`}>Not every app respects this, so try it in a test call first. Full screen and glass stay visible.</p>
      )}
      <Row label="Open at login">
        <Toggle
          label="Open at login"
          on={openAtLogin}
          onChange={(on) => window.readscript.loginItem.set(on).then(setOpenAtLogin)}
        />
      </Row>

      <p className={`mt-5 mb-1 ${NOTE}`}>On full screen and glass. The Island stays black.</p>
      <Row label="Text colour">
        <ColorPicker label="Text colour" value={settings.textColor} onChange={(textColor) => setSettings({ textColor })} />
      </Row>
      <Row label="Background">
        <ColorPicker
          label="Background"
          value={settings.background}
          onChange={(background) => setSettings({ background })}
        />
      </Row>
      <Row label="Upside down">
        <Toggle label="Upside down" on={settings.upsideDown} onChange={(upsideDown) => setSettings({ upsideDown })} />
      </Row>

      <div className="mt-6">
        <Row label="Remote control from a phone">
          <Toggle label="Remote control from a phone" on={settings.remote} onChange={(remote) => setSettings({ remote })} />
        </Row>
        {settings.remote ? (
          <RemoteCode />
        ) : (
          <p className={NOTE}>Start, pause and steer the script from a phone. It never shows your scripts.</p>
        )}
      </div>

      <div className="mt-6">
        <Row label="Let AI apps use my scripts">
          <Toggle label="Let AI apps use my scripts" on={settings.aiApps} onChange={(aiApps) => setSettings({ aiApps })} />
        </Row>
        {settings.aiApps ? (
          <>
            <Row label="Copy the setup for">
              <div className="-mr-3 flex">
                {AI_SETUPS.map(({ target, label }) => (
                  <button
                    key={target}
                    type="button"
                    onClick={() => {
                      window.readscript.aiApps.copySetup(target);
                      setCopied(target);
                    }}
                    className={`px-3 ${COPY_BUTTON}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Row>
            <p role="status" className={NOTE}>
              {copied === null
                ? "They can read, write and start scripts, but not delete them."
                : copied === "json"
                  ? "Copied. Paste it into the MCP settings of Claude, Cursor or another app."
                  : "Copied. Paste it into Terminal and press Return."}
            </p>
          </>
        ) : (
          <p className={NOTE}>Claude, Codex and other apps on this Mac can then read, write and start them.</p>
        )}
      </div>

    </main>
  );
}
