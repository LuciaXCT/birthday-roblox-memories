import React from "react";
import { Bike, Car, Compass, Navigation, UserCog } from "lucide-react";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const RideSelection: React.FC = () => {
  const stage = useJourneyStore((s) => s.stage);
  const char2 = useJourneyStore((s) => s.char2);
  const vehicle = useJourneyStore((s) => s.vehicle);
  const mode = useJourneyStore((s) => s.mode);
  const setVehicle = useJourneyStore((s) => s.setVehicle);
  const setMode = useJourneyStore((s) => s.setMode);
  const setStage = useJourneyStore((s) => s.setStage);
  const setCustomizerOpen = useJourneyStore((s) => s.setCustomizerOpen);

  if (stage !== "selection") return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4 md:bottom-8 md:justify-end md:pr-8">
      <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-amber-300/40 bg-slate-950/85 p-5 shadow-2xl backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-pink-300">
              Happy Birthday, {char2.name}!
            </p>
            <h2 className="font-serif-display text-2xl font-bold text-amber-100 sm:text-3xl">
              Choose your ride
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCustomizerOpen(true)}
            aria-label="Customize characters"
            className="flex min-h-11 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <UserCog size={15} />
            Customize Avatars
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setVehicle("car")}
            aria-label="Select Luxury Car"
            className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border p-3 text-sm font-semibold transition ${
              vehicle === "car"
                ? "border-amber-300 bg-amber-400/20 text-amber-200"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            <Car size={22} />
            <span>Roblox Coupe</span>
          </button>

          <button
            type="button"
            onClick={() => setVehicle("motorcycle")}
            aria-label="Select Motorcycle"
            className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border p-3 text-sm font-semibold transition ${
              vehicle === "motorcycle"
                ? "border-amber-300 bg-amber-400/20 text-amber-200"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            <Bike size={22} />
            <span>Sport Motorcycle</span>
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setMode("guided")}
            aria-label="Guided Cruise Mode"
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              mode === "guided"
                ? "border-sky-300 bg-sky-400/20 text-sky-200"
                : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            <Compass size={15} />
            Guided Cruise
          </button>

          <button
            type="button"
            onClick={() => setMode("manual")}
            aria-label="Manual Driving Mode"
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              mode === "manual"
                ? "border-sky-300 bg-sky-400/20 text-sky-200"
                : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            <Navigation size={15} />
            Manual Driving
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setCustomizerOpen(false);
            setStage("memory-lane");
          }}
          aria-label="Start Journey through Memory Lane"
          className="mt-4 min-h-12 w-full cursor-pointer rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
        >
          Start Journey
        </button>
      </div>
    </div>
  );
};
