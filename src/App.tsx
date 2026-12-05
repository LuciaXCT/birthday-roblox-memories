import React, { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { RotateCcw, Settings, UserCog } from "lucide-react";
import { GardenTown } from "./scene/GardenTown";
import { OpeningDoors } from "./scene/OpeningDoors";
import { VehicleRig } from "./scene/VehicleRig";
import { LoadingScreen } from "./components/LoadingScreen";
import { TitleScreen } from "./components/TitleScreen";
import { RideSelection } from "./components/RideSelection";
import { CharacterCustomizer } from "./components/CharacterCustomizer";
import { MemoryStop } from "./components/MemoryStop";
import { MemoryEditor } from "./components/MemoryEditor";
import { GazeboFinale } from "./components/GazeboFinale";
import { MobileControls } from "./components/MobileControls";
import { AudioToggle } from "./components/AudioToggle";
import { JourneyHud } from "./components/JourneyHud";
import { useJourneyStore } from "./store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export function App() {
  const stage = useJourneyStore((s) => s.stage);
  const customizerOpen = useJourneyStore((s) => s.customizerOpen);
  const setCustomizerOpen = useJourneyStore((s) => s.setCustomizerOpen);
  const editing = useJourneyStore((s) => s.editing);
  const setEditing = useJourneyStore((s) => s.setEditing);
  const restartJourney = useJourneyStore((s) => s.restartJourney);

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {/* Persistent Top-Right Utility Controls */}
      <div className="fixed right-3 top-3 z-20 flex items-center gap-2">
        {stage !== "doors" && (
          <>
            <button
              type="button"
              onClick={() => setCustomizerOpen(!customizerOpen)}
              aria-label="Toggle character customizer"
              className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-3 text-xs font-semibold text-white shadow-lg backdrop-blur-md hover:bg-slate-900"
            >
              <UserCog size={16} />
              <span className="hidden sm:inline">Avatars</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(!editing)}
              aria-label="Open memory editor and settings"
              className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-3 text-xs font-semibold text-white shadow-lg backdrop-blur-md hover:bg-slate-900"
            >
              <Settings size={16} />
              <span className="hidden sm:inline">Edit</span>
            </button>
            <button
              type="button"
              onClick={restartJourney}
              aria-label="Restart journey"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/75 text-white shadow-lg backdrop-blur-md hover:bg-slate-900"
            >
              <RotateCcw size={16} />
            </button>
          </>
        )}
        <AudioToggle />
      </div>

      {/* Full-Viewport 3D Scene */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          fov: isMobile ? 75 : 60,
          near: 0.1,
          far: 320,
          position: [0, 2.7, 45.5],
        }}
        aria-label="3D birthday scene"
      >
        <Suspense fallback={null}>
          <GardenTown />
          <OpeningDoors />
          <VehicleRig />
        </Suspense>
      </Canvas>

      {/* UI Overlays */}
      <LoadingScreen />
      <JourneyHud />
      <TitleScreen />
      <RideSelection />
      <CharacterCustomizer />
      <MemoryStop />
      <MemoryEditor />
      <GazeboFinale />
      <MobileControls />
    </main>
  );
}

export default App;
