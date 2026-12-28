import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Script {
  id: string;
  title: string;
  content: string;
  /** The folder's name, in the Mac app. Scripts without one are in no folder. */
  folder?: string;
  createdAt: number;
  updatedAt: number;
}

export type TextAlign = "left" | "center" | "right";

export type FontFamily = "sans" | "serif" | "mono";

export interface Settings {
  fontSize: number;
  scrollSpeed: number;
  mirrorMode: boolean;
  flipVertical: boolean;
  textAlign: TextAlign;
  bgColor: string;
  textColor: string;
  highlightColor: string;
  countdown: boolean;
  marginX: number;
  lineHeight: number;
  fontFamily: FontFamily;
  fontWeight: number;
}

export const DEFAULT_SETTINGS: Settings = {
  fontSize: 40,
  scrollSpeed: 3,
  mirrorMode: false,
  flipVertical: false,
  textAlign: "center",
  bgColor: "#000000",
  textColor: "#cccccc",
  highlightColor: "#ffffff",
  countdown: true,
  marginX: 8,
  lineHeight: 1.8,
  fontFamily: "sans",
  fontWeight: 400,
};

interface AppState {
  scripts: Script[];
  activeScriptId: string | null;
  settings: Settings;

  addScript: (title: string, content: string) => string;
  updateScript: (id: string, updates: Partial<Pick<Script, "title" | "content" | "folder">>) => void;
  deleteScript: (id: string) => void;
  /** Saves what was typed. Typing starts a script when none is open, and a script left empty is removed. */
  editActiveScript: (updates: Partial<Pick<Script, "title" | "content">>) => void;
  /** Fills the open script if nothing is written in it yet. Otherwise the import becomes a new script. */
  importScript: (title: string, content: string) => void;
  setActiveScript: (id: string | null) => void;
  updateSettings: (settings: Partial<Settings>) => void;
}

const STORAGE_KEY = "readscript-storage";

const findActive = ({ scripts, activeScriptId }: AppState) => scripts.find((s) => s.id === activeScriptId);

let loaded = false;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      scripts: [],
      activeScriptId: null,
      settings: DEFAULT_SETTINGS,

      addScript: (title, content) => {
        const id = crypto.randomUUID();
        set((state) => ({
          scripts: [
            { id, title, content, createdAt: Date.now(), updatedAt: Date.now() },
            ...state.scripts,
          ],
          activeScriptId: id,
        }));
        return id;
      },

      updateScript: (id, updates) =>
        set((state) => ({
          scripts: state.scripts.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s
          ),
        })),

      deleteScript: (id) =>
        set((state) => ({
          scripts: state.scripts.filter((s) => s.id !== id),
          activeScriptId: state.activeScriptId === id ? null : state.activeScriptId,
        })),

      editActiveScript: (updates) => {
        const { addScript, updateScript, deleteScript } = get();
        const active = findActive(get());
        const { title, content } = { title: "", content: "", ...active, ...updates };
        if (!active) addScript(title, content);
        else if (title || content) updateScript(active.id, updates);
        else deleteScript(active.id);
      },

      importScript: (title, content) => {
        const { addScript, updateScript } = get();
        const active = findActive(get());
        if (active && !active.content.trim()) updateScript(active.id, { title: active.title || title, content });
        else addScript(title, content);
      },

      setActiveScript: (id) => set({ activeScriptId: id }),

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),
    }),
    {
      name: STORAGE_KEY,
      // After the first load, saved data arrives from another tab. This tab stays on the script it has open.
      merge: (savedState, current) => ({
        ...current,
        ...(savedState as Partial<AppState> | undefined),
        ...(loaded && { activeScriptId: current.activeScriptId }),
      }),
    }
  )
);
loaded = true;

// Every save writes all the scripts, so a tab has to know what the others saved or it would undo it.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) useAppStore.persist.rehydrate();
  });
}
