import React from "react";
import { Sparkles } from "lucide-react";
import { playDoorChime, unlockAudio } from "../audio/soundscape";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const TitleScreen: React.FC = () => {
  const stage = useJourneyStore((s) => s.stage);
  const doorsOpening = useJourneyStore((s) => s.doorsOpening);
  const setDoorsOpening = useJourneyStore((s) => s.setDoorsOpening);

  if (stage !== "doors" || doorsOpening) return null;

  const openDoors = () => {
    unlockAudio();
    playDoorChime();
    setDoorsOpening(true);
  };

  return (
    // Anchored low so the golden gateway and both doors stay fully visible above the card.
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4 md:inset-x-auto md:bottom-8 md:left-8 md:justify-start">
      <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-amber-300/60 bg-slate-950/80 p-5 text-center shadow-2xl backdrop-blur-xl md:text-left">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/15 px-3 py-1 text-xs font-semibold text-amber-200">
          <Sparkles size={14} />
          <span>Special Birthday Adventure</span>
        </div>
        <h1 className="font-serif-display mt-3 text-3xl font-bold text-amber-100 sm:text-4xl">
          Our Roblox Memory World
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Open the garden doors to begin our 3D journey together.
        </p>
        <button
          type="button"
          onClick={openDoors}
          aria-label="Open doors and start birthday journey"
          className="mt-4 min-h-12 w-full cursor-pointer rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
        >
          Open Doors &amp; Start
        </button>
      </div>
    </div>
  );
};
