/** What the Mac app gives its screens. The other end is desktop/src/preload.js. */

export type Mode = "island" | "full" | "glass";

export interface MacSettings {
  mode: Mode;
  /** Follow the speaker's voice. When off, or when listening fails, the script scrolls at `wpm`. */
  voice: boolean;
  wpm: number;
  textScale: number;
  countdown: boolean;
  clicker: boolean;
}

export type Phase = "ready" | "countdown" | "reading" | "paused" | "done";
export type SessionCommand = "toggle" | "slower" | "faster" | "back";
export type ScriptsCommand = "new" | "delete";
export type VoiceFailure = "microphone" | "speech" | "unavailable";
export type VoiceEvent =
  | { type: "ready" }
  | { type: "heard"; text: string }
  | { type: "error"; reason: VoiceFailure };

export interface Notch {
  width: number;
  height: number;
}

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
  };
  session: {
    /** Set only in the Island, full screen and glass windows. */
    info: { mode: Mode; notch: Notch | null } | null;
    /** Starts reading the current script, or pauses and resumes it. */
    toggle(): void;
    close(reason: "user" | "done" | "empty"): void;
    report(phase: Phase): void;
    /** The Island lets clicks through to the app underneath unless the pointer is on it. */
    setHover(inside: boolean): void;
    onCommand(callback: (command: SessionCommand) => void): Unsubscribe;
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
