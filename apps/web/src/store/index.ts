import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Script {
  id: string;
  title: string;
  content: string;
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

interface AppState {
  scripts: Script[];
  activeScriptId: string | null;
  settings: Settings;

  addScript: (title: string, content: string) => string;
  updateScript: (id: string, updates: Partial<Pick<Script, "title" | "content">>) => void;
  deleteScript: (id: string) => void;
  setActiveScript: (id: string | null) => void;
  updateSettings: (settings: Partial<Settings>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      scripts: [],
      activeScriptId: null,
      settings: {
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
      },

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

      setActiveScript: (id) => set({ activeScriptId: id }),

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),
    }),
    { name: "readscript-storage" }
  )
);
