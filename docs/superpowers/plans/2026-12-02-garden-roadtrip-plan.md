# Garden Road-Trip Implementation Plan

> **For agentic workers:** Implementing sequentially with verified Vite production build and live Vercel deployment.

**Goal:** Redesign `birthday-roblox-memories` into a realistic, atmospheric 3-Act Twilight Garden Road-Trip across Roblox memories with auto-driving Coupe/Motorcycle, live customization, and candle-blowout fireworks.

**Tech Stack:** React 19, TypeScript, Vite 8, HTML5 2D Canvas (60fps parallax world), WebAudio API synth, Lucide icons.

**Spec:** `docs/superpowers/specs/2026-12-02-garden-roadtrip-design.md`

---

### Tasks
- [x] **Task 1: Typography & Design Tokens (`index.html`, `src/styles.css`)** — Load `Cormorant Garamond` and `Plus Jakarta Sans`, apply Midnight Botanical & Candlelight Gold palette.
- [ ] **Task 2: Data & Persistence (`src/data/memories.ts`)** — Typed `BirthdayConfig`, `RobloxMemory`, world archway coordinates along a 3400px scenic garden road, and `localStorage` persistence for live renaming and screenshot uploads.
- [ ] **Task 3: Audio & Acts 1–2 (`src/utils/sound.ts`, `src/components/LuxuryDoor.tsx`, `src/components/BirdGreeting.tsx`)** — Volumetric door opening, doves carrying silk banner, and Ride/Mode selection (`coupe` | `moto`, `auto` | `manual`).
- [ ] **Task 4: Scenic Garden Road-Trip Engine (`src/components/GardenRoadTrip.tsx`)** — Parallax twilight village with houses, gardens, fireflies, glowing border archways, Coupe/Moto physics, frosted-glass Memory Showcase, Interactive Cake Candle Blowout + Fireworks, and Customize Studio drawer.
- [ ] **Task 5: Wire App, Build & Deploy (`src/App.tsx`, `bun run build`, `git push`, `vercel --prod`)** — Zero build errors and live production deployment.
