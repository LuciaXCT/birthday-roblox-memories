// brokie was here >:3 | @quieterdown! | 6767 gng
export interface RobloxMemory {
  id: number;
  title: string;
  game: string;
  date: string;
  caption: string;
  accent: string;
  archX: number;
  houseStyle: "cottage" | "villa" | "conservatory" | "tower" | "cabin" | "pavilion";
  imageUrl?: string;
}

export interface BirthdayConfig {
  friendName: string;
  senderName: string;
  bannerTitle: string;
  bannerSubtitle: string;
  finalWish: string;
}

export type VehicleType = "coupe" | "moto";
export type DriveMode = "auto" | "manual";

export const DEFAULT_CONFIG: BirthdayConfig = {
  friendName: "Special Friend",
  senderName: "Player 2",
  bannerTitle: "Happy Birthday",
  bannerSubtitle: "Welcome to our twilight garden road trip",
  finalWish:
    "Thank you for every late-night obby, every chaotic lobby, and every quiet laugh along the way. No matter which world we spawn into next, I am always glad to share the ride with you.",
};

export const DEFAULT_MEMORIES: RobloxMemory[] = [
  {
    id: 1,
    title: "The First Late-Night Lobby",
    game: "Roblox — Natural Disaster Survival",
    date: "Chapter I",
    caption:
      "When 'just one quick round' turned into three hours of dodging meteors and laughing until our voices gave out.",
    accent: "#e6c27a",
    archX: 460,
    houseStyle: "cottage",
  },
  {
    id: 2,
    title: "The 2 AM Obby Pact",
    game: "Roblox — Tower of Hell",
    date: "Chapter II",
    caption:
      "Falling right before the final stage, blaming the ping in unison, and swearing 'last try' at least twelve times.",
    accent: "#e58f9e",
    archX: 930,
    houseStyle: "tower",
  },
  {
    id: 3,
    title: "Runway Royalty",
    game: "Roblox — Dress To Impress",
    date: "Chapter III",
    caption:
      "Iconic last-second outfits, five-star hyping in chat, and posing like we owned the entire server.",
    accent: "#d8b4fe",
    archX: 1410,
    houseStyle: "villa",
  },
  {
    id: 4,
    title: "Lanterns in the Dark",
    game: "Roblox — DOORS",
    date: "Chapter IV",
    caption:
      "Diving into the nearest wardrobe side by side, panicking at every flicker, and refusing to open Door 50 alone.",
    accent: "#7dd3fc",
    archX: 1890,
    houseStyle: "conservatory",
  },
  {
    id: 5,
    title: "Midnight Cruise",
    game: "Roblox — Brookhaven",
    date: "Chapter V",
    caption:
      "No goals, no timer — just driving through town under the streetlights talking about everything and nothing.",
    accent: "#86efac",
    archX: 2370,
    houseStyle: "cabin",
  },
  {
    id: 6,
    title: "Always My Player 2",
    game: "Roblox — Every World Together",
    date: "Today",
    caption:
      "Every screenshot, inside joke, and late-night call turned into something unforgettable. Wishing you the happiest birthday.",
    accent: "#f3c96b",
    archX: 2850,
    houseStyle: "pavilion",
  },
];

const CONFIG_KEY = "garden_roadtrip_config_v1";
const MEMORIES_KEY = "garden_roadtrip_memories_v1";

export function loadSavedData(): { config: BirthdayConfig; memories: RobloxMemory[] } {
  try {
    const rawCfg = localStorage.getItem(CONFIG_KEY);
    const rawMem = localStorage.getItem(MEMORIES_KEY);
    return {
      config: rawCfg ? { ...DEFAULT_CONFIG, ...JSON.parse(rawCfg) } : DEFAULT_CONFIG,
      memories: rawMem ? JSON.parse(rawMem) : DEFAULT_MEMORIES,
    };
  } catch {
    return { config: DEFAULT_CONFIG, memories: DEFAULT_MEMORIES };
  }
}

export function saveCustomData(config: BirthdayConfig, memories: RobloxMemory[]) {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    localStorage.setItem(MEMORIES_KEY, JSON.stringify(memories));
  } catch {
    // ignore quota errors
  }
}

export function resetCustomData() {
  try {
    localStorage.removeItem(CONFIG_KEY);
    localStorage.removeItem(MEMORIES_KEY);
  } catch {
    // ignore
  }
}
