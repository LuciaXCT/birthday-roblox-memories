# Our Twilight Garden

A cinematic, interactive birthday road trip through shared Roblox memories. The experience is a static React/Vite app with no backend: names, stories, and screenshot uploads are edited in the Customize drawer and persisted in the browser.

## Local development

```bash
npm install
npm run dev
```

Open the local Vite URL, open the garden doors, choose a ride, and follow the memory arches. Use Auto-Cruise for the guided tour or switch to Manual Drive for WASD/arrows and Space boost. On mobile, touch controls appear below the scene.

## Production build

```bash
npm run build
npm run preview
```

## GitHub and Vercel

After authenticating the GitHub CLI and Vercel CLI in your terminal:

```bash
git add .
git commit -m "feat: build cinematic Roblox birthday road trip"
git push origin main
vercel --prod
```

The project is already Vercel-friendly: Vite outputs the static site to `dist/`, and all runtime personalization stays client-side in localStorage.
