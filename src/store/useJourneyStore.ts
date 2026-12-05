import { create } from "zustand";

// brokie was here >:3 | @quieterdown! | 6767 gng
export type ClothingPattern = "solid" | "stripes" | "dots" | "gradient";
export type AccessoryType = "none" | "hat" | "glasses";
export type VehicleType = "car" | "motorcycle";
export type DriveMode = "guided" | "manual";
export type StageType = "doors" | "selection" | "memory-lane" | "finale";

export interface CharacterConfig {
  name: string;
  skin: string;
  hairStyle: number; // 0..4
  hairColor: string;
  clothing: string;
  pattern: ClothingPattern;
  accessory: AccessoryType;
}

export interface MemoryItem {
  title: string;
  date: string;
  story: string;
  screenshot: string | null;
}

export interface PersistedJourneyData {
  char1: CharacterConfig;
  char2: CharacterConfig;
  vehicle: VehicleType;
  mode: DriveMode;
  memories: MemoryItem[];
  letter: string;
}

export interface JourneyState extends PersistedJourneyData {
  stage: StageType;
  pathProgress: number;
  currentMemory: number; // 0 = driving, 1 | 2 | 3 = stop modal, 4 = done stops
  candleLit: boolean;
  audioOn: boolean;
  editing: boolean;
  customizerOpen: boolean;
  doorsOpening: boolean;

  setStage: (stage: StageType) => void;
  setDoorsOpening: (open: boolean) => void;
  setChar: (which: "char1" | "char2", patch: Partial<CharacterConfig>) => void;
  setVehicle: (vehicle: VehicleType) => void;
  setMode: (mode: DriveMode) => void;
  setPathProgress: (p: number) => void;
  setCurrentMemory: (m: number) => void;
  updateMemory: (index: number, patch: Partial<MemoryItem>) => void;
  setLetter: (letter: string) => void;
  setCandleLit: (lit: boolean) => void;
  toggleAudio: () => void;
  setAudioOn: (on: boolean) => void;
  setEditing: (editing: boolean) => void;
  setCustomizerOpen: (open: boolean) => void;
  restartJourney: () => void;
  importStateJson: (raw: string) => boolean;
  resetDefaults: () => void;
}

export const STORAGE_KEY = "birthday-app-state";

export const DEFAULT_PERSISTED: PersistedJourneyData = {
  char1: {
    name: "Player 2 (Me)",
    skin: "#f5cba7",
    hairStyle: 1,
    hairColor: "#2c1e16",
    clothing: "#6366f1",
    pattern: "solid",
    accessory: "glasses",
  },
  char2: {
    name: "Birthday Star",
    skin: "#fbd3b6",
    hairStyle: 3,
    hairColor: "#5c3317",
    clothing: "#ec4899",
    pattern: "gradient",
    accessory: "hat",
  },
  vehicle: "car",
  mode: "guided",
  memories: [
    {
      title: "Our First Chaotic Roblox Lobby",
      date: "Chapter I — First Round",
      story:
        "When 'just one quick round' turned into three hours of screaming in Natural Disaster Survival and refusing to log off.",
      screenshot: null,
    },
    {
      title: "The 2 AM Obby Pact",
      date: "Chapter II — Tower of Hell",
      story:
        "Falling at 99% together, blaming the lag in unison, and swearing 'last try' twelve times straight.",
      screenshot: null,
    },
    {
      title: "Squad Runway & Midnight Cruises",
      date: "Chapter III — Always My Player 2",
      story:
        "From iconic outfits to driving aimlessly through Brookhaven talking about life — every moment with you is unbeatable.",
      screenshot: null,
    },
  ],
  letter:
    "Happy Birthday! Thank you for every late-night Roblox lobby, every terrible joke on mic, and every laugh we have shared. No matter what game or world comes next, I am always grateful you are my Player 2.",
};

function loadInitial(): PersistedJourneyData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw);
    return {
      char1: { ...DEFAULT_PERSISTED.char1, ...(parsed.char1 || {}) },
      char2: { ...DEFAULT_PERSISTED.char2, ...(parsed.char2 || {}) },
      vehicle: parsed.vehicle === "motorcycle" ? "motorcycle" : "car",
      mode: parsed.mode === "manual" ? "manual" : "guided",
      memories:
        Array.isArray(parsed.memories) && parsed.memories.length === 3
          ? parsed.memories.map((m: Partial<MemoryItem>, idx: number) => ({
              ...DEFAULT_PERSISTED.memories[idx],
              ...m,
            }))
          : DEFAULT_PERSISTED.memories,
      letter: typeof parsed.letter === "string" ? parsed.letter : DEFAULT_PERSISTED.letter,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

const initial = loadInitial();

export const useJourneyStore = create<JourneyState>((set, get) => ({
  ...initial,
  stage: "doors",
  pathProgress: 0,
  currentMemory: 0,
  candleLit: true,
  audioOn: false,
  editing: false,
  customizerOpen: false,
  doorsOpening: false,

  setStage: (stage) => set({ stage }),
  setDoorsOpening: (doorsOpening) => set({ doorsOpening }),
  setChar: (which, patch) =>
    set((s) => ({ [which]: { ...s[which], ...patch } })),
  setVehicle: (vehicle) => set({ vehicle }),
  setMode: (mode) => set({ mode }),
  setPathProgress: (pathProgress) => set({ pathProgress }),
  setCurrentMemory: (currentMemory) => set({ currentMemory }),
  updateMemory: (index, patch) =>
    set((s) => ({
      memories: s.memories.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    })),
  setLetter: (letter) => set({ letter }),
  setCandleLit: (candleLit) => set({ candleLit }),
  toggleAudio: () => set((s) => ({ audioOn: !s.audioOn })),
  setAudioOn: (audioOn) => set({ audioOn }),
  setEditing: (editing) => set({ editing }),
  setCustomizerOpen: (customizerOpen) => set({ customizerOpen }),
  restartJourney: () =>
    set({
      stage: "selection",
      pathProgress: 0,
      currentMemory: 0,
      candleLit: true,
      doorsOpening: false,
    }),
  importStateJson: (raw) => {
    try {
      const parsed = JSON.parse(raw) as Partial<PersistedJourneyData> | null;
      if (!parsed || typeof parsed !== "object") return false;
      const looksLikeExport = Boolean(
        parsed.char1 || parsed.char2 || parsed.memories || parsed.letter
      );
      if (!looksLikeExport) return false;
      set({
        char1: { ...DEFAULT_PERSISTED.char1, ...(parsed.char1 || {}) },
        char2: { ...DEFAULT_PERSISTED.char2, ...(parsed.char2 || {}) },
        vehicle: parsed.vehicle === "motorcycle" ? "motorcycle" : "car",
        mode: parsed.mode === "manual" ? "manual" : "guided",
        memories:
          Array.isArray(parsed.memories) && parsed.memories.length === 3
            ? parsed.memories
            : get().memories,
        letter: typeof parsed.letter === "string" ? parsed.letter : get().letter,
      });
      return true;
    } catch {
      return false;
    }
  },
  resetDefaults: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    set({ ...DEFAULT_PERSISTED });
  },
}));

// Debounced 500ms persistence to localStorage
let saveTimer: number | null = null;
useJourneyStore.subscribe((state) => {
  if (saveTimer) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      const payload: PersistedJourneyData = {
        char1: state.char1,
        char2: state.char2,
        vehicle: state.vehicle,
        mode: state.mode,
        memories: state.memories,
        letter: state.letter,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, 500);
});

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
