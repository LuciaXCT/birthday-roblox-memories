# Cinematic Roblox Birthday Road Trip Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a polished three-act birthday road-trip site that is ready for `npm run build`, GitHub, and Vercel deployment.

**Architecture:** Keep `App` as the stage/config coordinator. Use focused scene components for doors, welcome, and road-trip interactions; a typed data module for editable content and persistence; a small WebAudio service for gesture-gated synthesized cues; and one responsive stylesheet for the cinematic gradient/canvas treatment.

**Tech Stack:** React 19, TypeScript, Vite 8, CSS, Canvas 2D, Lucide React, WebAudio, localStorage.

**Spec:** `docs/superpowers/specs/2026-12-02-cinematic-roblox-birthday-design.md`

## Global Constraints

- Palette: Midnight Garden `#090d12`, Slate Foliage `#131c24`, Warm Candlelight Gold `#e6c27a`, Ivory Parchment `#f3eee5`, Blossom Rose `#e58f9e`.
- Typography: Cormorant Garamond for editorial display copy and Plus Jakarta Sans for controls/body copy.
- Keep controls quiet; avoid generic SaaS grids, all-caps tracked eyebrows, and flat cartoon boxes.
- Support desktop and narrow mobile layouts, keyboard focus, Escape-to-close overlays, reduced motion, and touch driving controls.
- Audio starts only after an explicit user gesture and must fail silently when unavailable.
- Do not add a backend; screenshot uploads are stored as data URLs in localStorage.

## File map

- Modify `src/App.tsx`: coordinate the three-act stage and persisted state.
- Modify `src/data/memories.ts`: keep all public data types, defaults, validation/merge behavior, and storage helpers in one place.
- Modify `src/utils/sound.ts`: expose safe door, arch, ambient, and finale cues.
- Modify `src/components/LuxuryDoor.tsx`: own Act 1 interaction and open timing.
- Modify `src/components/BirdGreeting.tsx`: own Act 2 banner, ride selection, and launch action.
- Modify `src/components/GardenRoadTrip.tsx`: own the road scene, animation loop, controls, memory showcase, editor drawer, and finale.
- Modify `src/styles.css`: own responsive scenic styles, overlays, focus states, and reduced-motion behavior.
- Modify `index.html`: keep the document metadata and font loading aligned with the experience.
- Modify `README.md`: document install, dev, build, preview, and deployment commands.

### Task 1: Stabilize the typed data and audio boundaries

**Files:**
- Modify: `src/data/memories.ts`
- Modify: `src/utils/sound.ts`

**Interfaces:**
- `loadSavedData(): { config: BirthdayConfig; memories: RobloxMemory[] }`
- `saveCustomData(config: BirthdayConfig, memories: RobloxMemory[]): void`
- `resetCustomData(): void`
- `gardenAudio.playDoorOpen()`, `playArchChime()`, `playFirework()`, and `toggleBgm(): boolean`

- [ ] Confirm `BirthdayConfig`, `RobloxMemory`, `VehicleType`, and `DriveMode` expose the exact fields consumed by all scene components.
- [ ] Merge saved data with defaults instead of trusting malformed localStorage values; fall back to defaults on JSON/type errors.
- [ ] Keep storage keys versioned and preserve optional `imageUrl` data URLs without assuming a backend.
- [ ] Make `GardenAudio` browser-safe for missing AudioContext and stop any ambient timer when toggled off.
- [ ] Run `npm run build` and record the first clean type/build result before scene refinements.

### Task 2: Polish the Act 1 door and Act 2 arrival scenes

**Files:**
- Modify: `src/components/LuxuryDoor.tsx`
- Modify: `src/components/BirdGreeting.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- `LuxuryDoorProps { onOpened: () => void }`
- `BirdGreetingProps { config, vehicle, driveMode, onSelectVehicle, onSelectDriveMode, onStartJourney }`

- [ ] Use semantic buttons for all door actions and make the stage announce its purpose to screen readers.
- [ ] Preserve the 3D perspective reveal, central gold light leak, and single chime on the first activation.
- [ ] Keep the welcome banner prominent and cinematic, with birds and confetti as low-contrast motion layers.
- [ ] Make ride and mode buttons visibly selected with `aria-pressed`, and keep all copy in sentence case.
- [ ] Add responsive sizing so the door, banner, and selection controls fit a 320px-wide viewport without clipping.
- [ ] Add `prefers-reduced-motion` overrides for door transitions, birds, bokeh, and confetti.
- [ ] Build again and inspect the two stages at desktop and mobile widths.

### Task 3: Complete the road-trip scene and memory interaction model

**Files:**
- Modify: `src/components/GardenRoadTrip.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- `GardenRoadTripProps { config, memories, vehicle, driveMode, onChangeVehicle, onChangeDriveMode, onUpdateData }`
- Canvas animation state remains in refs; React state is reserved for visible overlays, progress, and toggles.

- [ ] Keep the Canvas scene at a stable internal resolution and scale it responsively in CSS.
- [ ] Render twilight sky, moon, parallax hills, houses, trees, lantern/arch glows, fireflies, road markings, gazebo, and cake in the animation loop.
- [ ] Keep both vehicle silhouettes driven by shared motion state, with two riders, headlight beams, wheel rotation, and suspension bounce.
- [ ] In Auto-Cruise, advance until each arch, pause once per memory, chime, and open the showcase; in Manual Drive, respond to WASD/arrows and Space boost.
- [ ] Provide touch buttons for reverse/drive/boost with pointer/touch release cleanup so controls cannot stick.
- [ ] Expose Next, Previous, Continue Cruise, and Manual Drive actions in the memory showcase; keep active memory state synchronized with the current index.
- [ ] Close memory, finale, and customize overlays with Escape and backdrop/close controls without advancing the vehicle unexpectedly.
- [ ] Keep a final gazebo trigger that opens the birthday letter and candle action; candle blowout must trigger fireworks and an audio cue.

### Task 4: Make customization durable and visually coherent

**Files:**
- Modify: `src/components/GardenRoadTrip.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- File input handler accepts `File`, converts to a data URL, and calls `onUpdateData` plus `saveCustomData`.
- Customize drawer edits `BirthdayConfig` and each `RobloxMemory` field through controlled inputs.

- [ ] Keep the drawer frosted and editorial rather than card-grid-like; group fields by greeting, letter, and memory sequence.
- [ ] Support editing friend name, sender name, final letter, memory title, Roblox game, story, and screenshot upload.
- [ ] Persist every change and restore it after a page reload.
- [ ] Add a clear reset action that restores typed defaults and closes no unrelated overlay.
- [ ] Ensure inputs have labels, usable focus states, and sufficient contrast on mobile.
- [ ] Verify a saved name/story appears in both the HUD and finale letter after reload.

### Task 5: Documentation, production verification, and handoff

**Files:**
- Modify: `README.md`
- Verify: production build and browser journey

- [ ] Document `npm install`, `npm run dev`, `npm run build`, `npm run preview`, GitHub push, and `vercel --prod` commands.
- [ ] Run `npm run build` from the project root and require exit code 0 with no TypeScript/Vite errors.
- [ ] Start the dev server and use Playwright to verify: door opens, welcome stage appears, ride/mode selection works, road-trip canvas renders, memory showcase opens/closes, customize changes persist, and manual touch controls render.
- [ ] Capture a desktop and mobile screenshot during browser verification for visual inspection.
- [ ] Check `git diff --stat` and `git status --short`; do not claim a commit or deployment while the environment keeps `.git` read-only.
- [ ] Hand off exact terminal commands for the user to commit, push, and deploy from their authenticated terminal.
