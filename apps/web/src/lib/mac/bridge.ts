/** What the Mac app gives its screens. The other end is apps/mac/src/preload.js. */

import type { FontFamily } from "@/store";

export type Mode = "island" | "full" | "glass";

export interface MacSettings {
  mode: Mode;
  /** Follow the speaker's voice. When off, or when listening fails, the script scrolls at `wpm`. */
  voice: boolean;
  wpm: number;
  textScale: number;
  countdown: boolean;
  clicker: boolean;
  typeface: FontFamily;
  /** The colours and `upsideDown` are for full screen and glass. The Island stays black, like the notch. */
  textColor: string;
  background: string;
  upsideDown: boolean;
  /** AI apps on this Mac may read, write and start scripts. */
  aiApps: boolean;
  /** Film the speaker while the script is read. */
  record: boolean;
  /** Leave the Island out of screen sharing, recordings and screenshots. */
  hideIsland: boolean;
  /** A phone on the same network may start, pause and steer the script. */
  remote: boolean;
}

export type Phase = "ready" | "countdown" | "reading" | "paused" | "done";
export type SessionCommand = "toggle" | "slower" | "faster" | "back" | "previousSection" | "nextSection";
export type ScriptsCommand = "new" | "delete" | "export" | "find";
export type AiSetup = "claude-code" | "codex" | "json";
export type VoiceFailure = "microphone" | "speech" | "unavailable";
export type VoiceEvent =
  | { type: "ready" }
  | { type: "heard"; text: string }
  | { type: "error"; reason: VoiceFailure };

export interface Notch {
  width: number;
  height: number;
}

/** What an AI app asked for, and the answer it gets. */
export interface ScriptRequest {
  tool: string;
  input: Record<string, unknown>;
}
export interface ScriptReply {
  text?: string;
  error?: string;
}

/** How a phone reaches this Mac, or why it cannot. The picture is a QR code of the link. */
export type RemoteLink = { link: string; picture: string } | { problem: string };

type Unsubscribe = () => void;

export interface Bridge {
  settings: {
    get(): MacSettings;
    set(patch: Partial<MacSettings>): void;
    subscribe(callback: (settings: MacSettings) => void): Unsubscribe;
  };
  loginItem: {
    get(): Promise<boolean>;
    /** Resolves to what macOS now reports, which can differ from what was asked. */
    set(openAtLogin: boolean): Promise<boolean>;
  };
  scripts: {
    onCommand(callback: (command: ScriptsCommand) => void): Unsubscribe;
    /** Shows the right-click menu of a script. Its choice arrives through `onCommand`. */
    showMenu(): void;
    confirmDelete(title: string): Promise<boolean>;
    /** Asks where to save, then writes a text file. Resolves to what went wrong, or null. */
    exportText(title: string, content: string): Promise<string | null>;
    /** Answers AI apps, from the script window only. */
    onRequest(answer: (request: ScriptRequest) => ScriptReply): Unsubscribe;
  };
  aiApps: {
    /** Copies what connects an AI app to ReadScript. */
    copySetup(target: AiSetup): void;
  };
  session: {
    /** Set only in the Island, full screen and glass windows. */
    info: { mode: Mode; notch: Notch | null; record: boolean } | null;
    /** Starts reading the current script, or pauses and resumes it. */
    toggle(): void;
    close(reason: "user" | "done" | "empty"): void;
    report(phase: Phase): void;
    /** The Island lets clicks through to the app underneath unless the pointer is on it. */
    setHover(inside: boolean): void;
    onCommand(callback: (command: SessionCommand) => void): Unsubscribe;
  };
  remote: {
    /** The link is new each time the remote is turned on or the app starts. */
    link(): Promise<RemoteLink>;
    copyLink(): void;
  };
  /** The video file, written from the Island, full screen and glass windows only. */
  recording: {
    /** Creates the file. Resolves to what went wrong, or null. */
    start(title: string): Promise<string | null>;
    write(video: ArrayBuffer): Promise<string | null>;
    /** All of the video was written. The app then closes the file and shows it in the Finder. */
    finish(): void;
    /** The window is about to close, so the rest of the video has to be written now. */
    onStop(callback: () => void): Unsubscribe;
  };
  voice: {
    start(): void;
    stop(): void;
    onEvent(callback: (event: VoiceEvent) => void): Unsubscribe;
  };
}

declare global {
  interface Window {
    readscript: Bridge;
  }
}
