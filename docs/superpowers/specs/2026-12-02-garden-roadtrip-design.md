# Twilight Garden Road-Trip — Birthday & Roblox Memory World Spec

**Date:** 2026-12-02  
**Project:** `birthday-roblox-memories`  
**Deploy Target:** GitHub (`LuciaXCT/birthday-roblox-memories`) + Vercel (`https://birthday-roblox-memories.vercel.app`)

## Vision
A cinematic, luxury interactive birthday experience celebrating shared memories playing Roblox together. Instead of static lists or cluttered templates, the visitor opens ornate mahogany doors, is greeted by graceful doves carrying a silk welcome banner, chooses a car or motorcycle, and rides through an illuminated twilight garden village dotted with cozy houses, fireflies, and glowing memory archway borders.

## Visual System
- **Palette:**
  - Midnight Garden: `#090d12`
  - Slate Foliage: `#131c24`
  - Warm Candlelight Gold: `#e6c27a`
  - Ivory Parchment: `#f3eee5`
  - Blossom Rose: `#e58f9e`
- **Typography:**
  - Display: `Cormorant Garamond`
  - Body / UI: `Plus Jakarta Sans`
- **Restraint Principles:**
  - Keep HUD chrome minimal so the parallax garden world and vehicle stay the hero.
  - Sentence case labels where natural; no tracked ALL-CAPS eyebrows above every heading.

## Three-Act Flow
1. **Act 1 (`LuxuryDoor.tsx`):** Arched mahogany double doors with 24k brass trim, warm light leaking through the center seam, and 3D swing animation with golden bloom.
2. **Act 2 (`BirdGreeting.tsx`):** Two animated doves carrying the silk-and-gold birthday banner across the twilight sky, leading into a clean Ride & Mode selector (`Luxury Coupe` or `Sport Motorcycle`, `Auto-Cruise` or `Manual Drive`).
3. **Act 3 (`GardenRoadTrip.tsx`):**
   - Multi-layer parallax twilight sky, stars, moon, botanical hills, warm-lit village cottages/villas, drifting fireflies, and glowing archway borders along a continuous scenic road (`WORLD_WIDTH = 3400`).
   - Detailed procedural Canvas rendering for both Coupe Car and Motorcycle (spinning wheels, suspension bob, warm headlight cones, dual riders).
   - Auto-Cruise smoothly accelerates between chapters and pauses gently at each glowing Memory Border Archway to present the frosted-glass Memory Modal (`memories.ts`), with optional real screenshot upload & live customization persisted in `localStorage`.
   - Finale at the Garden Gazebo (`x = 3180`): interactive lit birthday cake where blowing out the candles triggers twilight fireworks and the final birthday letter.
