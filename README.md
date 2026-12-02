# 🎂 Birthday 3D World — Roblox Memory Lane

An interactive 3D birthday web application built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **Drei**, **Zustand**, **Troika 3D Text**, and **Tailwind CSS**.

## Features
- **Stage 1 — 3D Opening Doors:** Animated luxury mahogany & gold double doors that swing open on click.
- **Stage 2 — Ride Selection:** Choose between a procedural **Roblox Coupe Car** or **Sport Motorcycle**, and ride in **Guided Cruise** or **Manual Driving** mode.
- **Stage 3 — 3D Garden Town & Memory Lane:** Winding `CatmullRomCurve3` road through pastel houses, instanced trees & flowers, warm lanterns, animated blocky animals, and 3 glowing crystal Memory Stops.
- **Roblox-Style Character Customizer:** Live 3D updates for skin tone, 5 hair styles, clothing color + 4 procedural patterns, accessories (hat / glasses), and 3D floating name tags (`troika-three-text`).
- **Birthday Gazebo Finale:** Parchment birthday letter, clickable interactive 3D candle blowout, smoke puffs, instanced confetti explosion, and floating 3D `"Happy Birthday!"` text.
- **Persistence & Sharing:** All customization saves automatically to browser `localStorage` (`birthday-app-state`). To share your customized birthday surprise with your friend, click **Edit -> Export JSON** to download `birthday-memories.json`, send it to them, and have them click **Import JSON** in their browser.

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
