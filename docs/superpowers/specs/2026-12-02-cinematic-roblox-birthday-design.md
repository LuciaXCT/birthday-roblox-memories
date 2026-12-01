# Cinematic Roblox Birthday Road Trip

## Intent

Turn a shared Roblox history into a small, replayable ritual: open the garden doors, choose a ride, cruise through memory archways, and end at a birthday gazebo. The experience should feel like a handcrafted evening scene rather than a dashboard or slideshow.

## Experience architecture

- `App` owns the three-act state machine, selected ride/mode, and persisted content.
- `LuxuryDoor` owns the entry reveal and chime.
- `BirdGreeting` owns the welcome banner and ride/mode choice.
- `GardenRoadTrip` owns the road scene, vehicle motion, memory stops, manual input, mobile controls, music toggle, customize drawer, and gazebo ending.
- `src/data/memories.ts` defines typed configuration and memory records, default seed content, and localStorage serialization.
- `src/utils/sound.ts` provides gesture-gated WebAudio synthesis for chimes, ambient motion, and celebration cues.

## Visual system

Midnight Garden and Slate Foliage anchor the screen. Warm Candlelight Gold is reserved for wayfinding, light sources, and the birthday moment; Blossom Rose is a rare emotional accent. Cormorant Garamond carries the editorial voice and Plus Jakarta Sans handles controls and helper copy. Scenic layers use gradients, silhouettes, blur, and low-frequency motion so the interface remains legible and the controls stay quiet.

## Motion and interaction

Act 1 uses perspective door rotation with a gold seam glow. Act 2 layers bird silhouettes, silk banner movement, bokeh, and confetti. Act 3 keeps the vehicle moving along a road in Auto-Cruise, pauses at memory borders, and supports Manual Drive with WASD/arrows and Space boost. A reduced-motion media query disables nonessential looping motion without hiding content.

## Content and persistence

Three seeded memories make the journey complete on first load. Each memory exposes a title, Roblox game name, date, story, and optional screenshot data URL. A customize drawer edits the greeting names, letter copy, and memory fields; changes are written to `localStorage` and restored on reload. Uploads are stored as data URLs for a no-backend GitHub/Vercel deployment.

## Responsive and accessible behavior

The experience is fluid from narrow mobile screens to desktop. Buttons are native controls with visible focus states and sentence-case labels. Manual drive adds touch buttons for phones. Audio starts only after an explicit user gesture and has a visible mute/toggle control. Keyboard escape closes overlays and drawers.

## Verification

- Run `npm run build` (or `vite build`) and require a zero exit code.
- Run a local Vite server and use Playwright to verify Act 1 → Act 2 → Act 3, memory navigation, customize persistence, and mobile control visibility.
- Leave GitHub push and Vercel production deployment as terminal commands for the user unless existing authentication is available and explicitly in scope.
