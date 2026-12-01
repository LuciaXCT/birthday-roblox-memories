// brokie was here >:3 | @quieterdown! | 6767 gng
export interface RobloxMemory {
  id: number;
  title: string;
  game: string;
  date: string;
  caption: string;
  accent: string;
  pixelEmoji: string;
  worldX: number;
  worldY: number;
  imageUrl?: string;
}

export const BIRTHDAY_CONFIG = {
  friendName: "Special Friend",
  senderName: "Your Player 2",
  bannerTitle: "HAPPY BIRTHDAY!",
  bannerSubtitle: "Welcome to our Pixel Roblox Memory World",
  finalWish:
    "Thank you for every late-night obby, every chaotic lobby, and every laugh we shared. No matter what game we play next, I'm always glad you're my Player 2. Happy Birthday!",
};

export const ROBLOX_MEMORIES: RobloxMemory[] = [
  {
    id: 1,
    title: "First Late-Night Lobby",
    game: "Roblox — Natural Disaster Survival",
    date: "Memory #01",
    caption:
      "When we first queued up just to 'play one quick round' and somehow ended up laughing for 3 hours straight while getting blown off the map.",
    accent: "#ffd166",
    pixelEmoji: "🌩️",
    worldX: 210,
    worldY: 310,
  },
  {
    id: 2,
    title: "The Endless Obby Rage",
    game: "Roblox — Tower of Hell",
    date: "Memory #02",
    caption:
      "Falling at 99% together, blaming the lag, and promising 'last try' at 2 AM at least twelve times in a row.",
    accent: "#ff6b9d",
    pixelEmoji: "🧱",
    worldX: 430,
    worldY: 250,
  },
  {
    id: 3,
    title: "Squad Chaotic Fashion",
    game: "Roblox — Dress To Impress",
    date: "Memory #03",
    caption:
      "10/10 iconic outfits, questionable themes, and hyping each other up in chat like it was the Met Gala.",
    accent: "#c77dff",
    pixelEmoji: "👑",
    worldX: 660,
    worldY: 290,
  },
  {
    id: 4,
    title: "Screaming in the Dark",
    game: "Roblox — DOORS",
    date: "Memory #04",
    caption:
      "Hiding in the same closet, panicking at Rush, and yelling 'GO GO GO' on mic while refusing to open the next door first.",
    accent: "#4cc9f0",
    pixelEmoji: "🚪",
    worldX: 900,
    worldY: 230,
  },
  {
    id: 5,
    title: "Cozy Chill Hangout",
    game: "Roblox — Brookhaven / Hangout",
    date: "Memory #05",
    caption:
      "When we didn't even care about winning — just driving around, messing with emotes, and talking about life.",
    accent: "#80ed99",
    pixelEmoji: "🚗",
    worldX: 1140,
    worldY: 280,
  },
  {
    id: 6,
    title: "Best Duo Forever",
    game: "Roblox — Every Game Together",
    date: "Today — Your Birthday!",
    caption:
      "Every screenshot, every inside joke, and every hour spent together turned into my favorite memories. Happy Birthday!!",
    accent: "#f7b801",
    pixelEmoji: "🎂",
    worldX: 1380,
    worldY: 240,
  },
];
