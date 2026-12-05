import React from "react";
import { Cake, RotateCcw } from "lucide-react";
import { playCandleFanfare, unlockAudio } from "../audio/soundscape";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const GazeboFinale: React.FC = () => {
  const stage = useJourneyStore((s) => s.stage);
  const char1 = useJourneyStore((s) => s.char1);
  const char2 = useJourneyStore((s) => s.char2);
  const letter = useJourneyStore((s) => s.letter);
  const candleLit = useJourneyStore((s) => s.candleLit);
  const editing = useJourneyStore((s) => s.editing);
  const setLetter = useJourneyStore((s) => s.setLetter);
  const setCandleLit = useJourneyStore((s) => s.setCandleLit);
  const restartJourney = useJourneyStore((s) => s.restartJourney);

  if (stage !== "finale") return null;

  const blowCandle = () => {
    unlockAudio();
    playCandleFanfare();
    setCandleLit(false);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 md:bottom-8 md:justify-end md:pr-8">
      <div className="pointer-events-auto max-h-[60vh] w-full max-w-md overflow-y-auto rounded-2xl border border-amber-400/60 bg-amber-50/95 p-6 text-slate-900 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-2 text-amber-800">
          <Cake size={22} />
          <span className="text-xs font-bold uppercase tracking-wider">
            Birthday Gazebo Finale
          </span>
        </div>

        <h2 className="font-serif-display mt-2 text-3xl font-bold text-slate-950">
          Happy Birthday, {char2.name}
        </h2>

        {editing ? (
          <textarea
            rows={4}
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            aria-label="Edit birthday letter"
            className="mt-3 w-full rounded-xl border border-amber-900/20 bg-white p-3 text-sm text-slate-900"
          />
        ) : (
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800">
            {letter}
          </p>
        )}

        <p className="font-serif-display mt-4 text-lg font-semibold italic text-rose-700">
          With love — {char1.name}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {candleLit ? (
            <button
              type="button"
              onClick={blowCandle}
              aria-label="Blow out the birthday candle"
              className="min-h-12 flex-1 cursor-pointer rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-110"
            >
              Blow the Candle
            </button>
          ) : (
            <button
              type="button"
              onClick={restartJourney}
              aria-label="Replay birthday journey"
              className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-amber-200 hover:bg-slate-800"
            >
              <RotateCcw size={16} />
              Ride Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
