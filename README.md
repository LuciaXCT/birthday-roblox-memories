# 🎂 Birthday 3D World — Roblox Memory Lane

An interactive 3D birthday web application built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **Drei**, **Zustand**, **Troika 3D Text**, and **Tailwind CSS**.

## Features
- **Stage 1 — Garden Gateway Doors:** A stone-and-gold arched gateway with flanking lanterns, flower beds and drifting sparkles; the mahogany double doors swing open with a synthesized chime.
- **Stage 2 — Ride Selection:** Choose between a procedural **Roblox Coupe Car** or **Sport Motorcycle**, and ride in **Guided Cruise** or **Manual Driving** mode.
- **Stage 3 — Garden Village & Memory Lane:** A winding `CatmullRomCurve3` road with stone curbs, seven pastel cottages (trim, stoops, flower boxes, awnings, fences), instanced trees, bushes and wildflowers, park benches, fireflies, and 3 glowing crystal Memory Stops.
- **Journey HUD:** Live progress from **Stop 1 → Stop 2 → Stop 3 → Gazebo** with a one-tap **Guided / Manual** toggle that works mid-journey.
- **Roblox-Style Character Customizer:** Live 3D updates for skin tone, 5 hair styles, clothing color + 4 procedural patterns, accessories (hat / glasses), and 3D floating name tags (`troika-three-text`).
- **Memory Stops:** Read or edit each memory, jump between them with **Previous / Next**, continue driving, and add a screenshot (validated, max 4 MB).
- **Birthday Gazebo Finale:** Fairy-lit, scalloped-roof gazebo with a three-tier frosted cake; click the 3D candle (or the button) for smoke, 150-piece confetti, a fanfare chime and floating 3D `"Happy Birthday!"` text.
- **Persistence & Sharing:** All customization saves automatically to browser `localStorage` (`birthday-app-state`). Use **Edit → Export JSON** to download `birthday-memories.json`, then **Import JSON** on another device.

## Controls
| Action | Keyboard | Touch |
| --- | --- | --- |
| Accelerate | `W` / `↑` | Green accelerate pad |
| Brake / reverse | `S` / `↓` | Rose brake pad |
| Steer | `A` `D` / `←` `→` | Left / right pads |
| Boost | Hold `Shift` or `Space` | Hold **Boost** |

Guided Cruise follows the road automatically and slows gently at each crystal. Manual mode clamps you inside the road shoulder. In the guided or manual HUD you can switch modes at any time.

## Local Setup
```bash
npm install
npm run dev
```

## Deploy
```bash
npm run build
npx vercel deploy --prod
```
