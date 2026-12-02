# Birthday 3D Web App — Architecture & Blueprint (Phase 0)

**Date:** 2026-12-02  
**Project:** `birthday-roblox-memories` (Real-Time 3D Edition)  
**Target Stack:** React 19, TypeScript 5+, Vite 8, Tailwind CSS, Three.js, `@react-three/fiber` v9, `@react-three/drei` v10, `zustand`, `troika-three-text`

---

## 1. Dependency-Ordered Task List
1. **Scaffold & Dependencies (Phase 1):** Install `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `zustand`, `troika-three-text`, `@tailwindcss/vite` / `tailwindcss`. Build `<LoadingScreen>`, base `<Canvas>`, lighting, and 3D `<TitleScreen>` double doors with `useFrame` + `useRef` opening animation. Verify `npm run build`.
2. **Zustand Store & Persistence (Phase 1/2):** Define `useJourneyStore` with debounced `localStorage` persistence (`birthday-app-state`) and Export/Import JSON actions.
3. **Blocky Roblox Characters & Live Customizer (Phase 2):** Build procedural blocky `<BlockyCharacter>` (skin, 5 hair styles, clothing color + 4 procedural canvas patterns, 3 accessories, `troika-three-text` 3D name tag) + `<CharacterCustomizer>` overlay updating in real time. Verify `npm run build`.
4. **Garden Town 3D World (Phase 3):** Build `CatmullRomCurve3` winding road ribbon + dashed line, displaced Perlin-style terrain, 6 varied pastel/luxury houses, instanced `<Trees>` & `<Flowers>`, 10 warm `<Lanterns>` (<= 12 point lights), 3 animated blocky animals (bird, rabbit, cat), `<Gazebo>`, `<Sky />`, and `<fog>`. Verify `npm run build`.
5. **Vehicles, Ride Selection & Follow Camera (Phase 4):** Build procedural `<CarMesh>` & `<MotorcycleMesh>`, `<RideSelection>` UI (Stage 2), parented Char1 + Char2 riders, `Guided` path interpolation vs `Manual` (`WASD`/arrows + `<MobileControls>`), smooth lerp `<FollowCamera>`, and responsive FOV. Verify `npm run build`.
6. **Memory Stops & Story Overlays + Editor (Phase 5):** Place 3 glowing crystal `<MemoryMarkers>` at curve progress `0.25`, `0.50`, `0.75`, decelerate on proximity, fade in frosted `<MemoryStop>` modal, and add `<MemoryEditor>` for live text + base64 screenshot editing. Verify `npm run build`.
7. **Finale: Gazebo, Letter, Candle Blowout & Confetti (Phase 6):** Arrive at `progress = 1.0`, orbit camera to gazebo, display parchment `<GazeboFinale>` letter + interactive 3D `<BirthdayCandle>` (flame flicker in `useFrame`, blowout animation + rising smoke spheres), instanced 150-piece `<ConfettiSystem>`, and floating 3D `Happy Birthday` `troika-three-text`. Verify `npm run build`.
8. **Audio, Responsive, Accessibility & QA/Deploy (Phases 7–8):** Persistent `<AudioToggle>` with WebAudio ambient synth + `visibilitychange` pause, `prefers-reduced-motion` support, WCAG AA contrast + focus rings + `aria-label`s, `vercel.json`, `.env.example`, updated `README.md`, Playwright + build verification, GitHub push, and live `vercel --prod` deploy.

---

## 2. React Component Tree
```
<App>
  ├── <LoadingScreen />          (drei useProgress overlay)
  ├── <TitleScreen />            (Stage 1 HTML prompt over 3D double doors)
  ├── <RideSelection />          (Stage 2 vehicle + cruise/manual selector)
  ├── <MemoryLane />             (Stage 3 HUD + overlays + 3D Canvas)
  │     ├── <Canvas>             (R3F Scene Graph)
  │     ├── <MemoryStop /> ×3    (story + screenshot frosted modal)
  │     └── <GazeboFinale />     (parchment birthday letter + blow candle CTA)
  ├── <CharacterCustomizer />    (collapsible left drawer / mobile bottom sheet)
  ├── <MemoryEditor />           (settings drawer + JSON Export/Import)
  ├── <MobileControls />         (large >= 44px steer/throttle buttons in manual mode)
  └── <AudioToggle />            (persistent top-right sound toggle)
```

---

## 3. R3F Scene Graph
```
<Canvas shadows dpr={[1, 2]} aria-label="3D birthday scene">
  ├── <Sky />
  ├── <ambientLight intensity={0.4} />
  ├── <directionalLight castShadow />  (golden hour)
  ├── <hemisphereLight />
  ├── <fog attach="fog" args={['#ffecd2', 30, 85]} />
  ├── <OpeningDoors />                 (Stage 1 active; fades after open)
  ├── <GardenTown>
  │     ├── <Ground />                 (displaced vertex grid)
  │     ├── <Road />                   (CatmullRomCurve3 ribbon + center line)
  │     ├── <Houses />                 (6 varied houses)
  │     ├── <Trees />                  (instanced, 20 trees)
  │     ├── <Flowers />                (instanced, 80 blooms)
  │     ├── <Lanterns />               (10 lanterns <= 12 point lights)
  │     ├── <Animals />                (bird, rabbit, cat)
  │     └── <Gazebo />                 (pillars, striped roof, table, interactive candle, 3D text)
  ├── <VehicleGroup>
  │     ├── <VehicleMesh />            (Car or Motorcycle)
  │     ├── <BlockyCharacter id="1" /> (with 3D troika-three-text name)
  │     └── <BlockyCharacter id="2" />
  ├── <MemoryMarkers /> ×3             (0.25, 0.50, 0.75)
  ├── <ConfettiSystem />               (instanced particles after candle blowout)
  └── <FollowCamera />                 (useFrame lerp, 0 setState calls)
```

---

## 4. Zustand Store Schema (`useJourneyStore`)
```typescript
export interface CharacterConfig {
  name: string;
  skin: string;
  hairStyle: number; // 0..4
  hairColor: string;
  clothing: string;
  pattern: 'solid' | 'stripes' | 'dots' | 'gradient';
  accessory: 'none' | 'hat' | 'glasses';
}

export interface MemoryItem {
  title: string;
  date: string;
  story: string;
  screenshot: string | null;
}

export interface JourneyState {
  char1: CharacterConfig;
  char2: CharacterConfig;
  vehicle: 'car' | 'motorcycle';
  mode: 'guided' | 'manual';
  stage: 'doors' | 'selection' | 'memory-lane' | 'finale';
  pathProgress: number;     // 0..1 synced on stop/checkpoint only (live frame uses ref)
  currentMemory: number;    // 0 = riding, 1/2/3 = active stop, 4 = finished stops
  memories: MemoryItem[];
  letter: string;
  candleLit: boolean;
  audioOn: boolean;
  editing: boolean;
  customizerOpen: boolean;
}
```
*Strict R3F Purity Rule:* Per-frame animation (`pathProgress` while driving, wheel rotation, camera lerp, flame flicker) mutates `useRef` values inside `useFrame` — NEVER `setState` per frame.

---

## 5. Data Persistence Plan
- **Key:** `birthday-app-state` in `localStorage`
- **Writes:** Subscribed via Zustand listener debounced at `500ms` (wrapped in `try/catch`).
- **Load:** On initialization, parse `localStorage` safely and merge with typed defaults (auto-recovering to defaults on corrupt JSON).
- **Export:** Downloads `birthday-memories.json` via `Blob` + `URL.createObjectURL`.
- **Import:** Reads `.json` file via `FileReader`, validates shape, and hydrates `useJourneyStore`.

---

## 6. Mobile vs Desktop Strategy
- **Detection:** `window.matchMedia('(pointer: coarse)')` + responsive viewport breakpoint (`< 768px`).
- **Mobile:** Full-viewport `<Canvas>` with `touch-action: none`, `FOV = 75`, slide-up bottom sheets (`max-h-[60vh]`), touch controls (`>= 48px`) anchored bottom-left/right when `mode === 'manual'`.
- **Desktop:** Full-viewport `<Canvas>` with `FOV = 60`, collapsible left customizer panel (`300px`), centered glass memory modals (`max-w-[580px]`).
