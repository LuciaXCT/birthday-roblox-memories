import React from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Zap } from "lucide-react";
import { manualInputRef } from "../scene/VehicleRig";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const MobileControls: React.FC = () => {
  const stage = useJourneyStore((s) => s.stage);
  const mode = useJourneyStore((s) => s.mode);
  const currentMemory = useJourneyStore((s) => s.currentMemory);

  if (stage !== "memory-lane" || mode !== "manual" || currentMemory !== 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-5 z-20 flex items-end justify-between"
      aria-label="Manual driving touch controls"
    >
      {/* Left/Right steering */}
      <div className="pointer-events-auto flex gap-3">
        <button
          type="button"
          aria-label="Steer left"
          onPointerDown={() => {
            manualInputRef.steer = -1;
          }}
          onPointerUp={() => {
            manualInputRef.steer = 0;
          }}
          onPointerLeave={() => {
            manualInputRef.steer = 0;
          }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300/40 bg-slate-950/75 text-amber-100 shadow-lg backdrop-blur-md active:scale-95"
        >
          <ArrowLeft size={26} />
        </button>
        <button
          type="button"
          aria-label="Steer right"
          onPointerDown={() => {
            manualInputRef.steer = 1;
          }}
          onPointerUp={() => {
            manualInputRef.steer = 0;
          }}
          onPointerLeave={() => {
            manualInputRef.steer = 0;
          }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300/40 bg-slate-950/75 text-amber-100 shadow-lg backdrop-blur-md active:scale-95"
        >
          <ArrowRight size={26} />
        </button>
      </div>

      {/* Boost + brake/drive */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        <button
          type="button"
          aria-label="Hold to boost"
          onPointerDown={() => {
            manualInputRef.boost = true;
          }}
          onPointerUp={() => {
            manualInputRef.boost = false;
          }}
          onPointerLeave={() => {
            manualInputRef.boost = false;
          }}
          className="flex h-11 items-center gap-1.5 rounded-full border border-sky-300/50 bg-sky-950/80 px-4 text-xs font-bold text-sky-200 shadow-lg backdrop-blur-md active:scale-95"
        >
          <Zap size={15} />
          Boost
        </button>
        <div className="flex gap-3">
          <button
            type="button"
            aria-label="Brake or reverse"
            onPointerDown={() => {
              manualInputRef.throttle = -1;
            }}
            onPointerUp={() => {
              manualInputRef.throttle = 0;
            }}
            onPointerLeave={() => {
              manualInputRef.throttle = 0;
            }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-300/40 bg-slate-950/75 text-rose-200 shadow-lg backdrop-blur-md active:scale-95"
          >
            <ArrowDown size={26} />
          </button>
          <button
            type="button"
            aria-label="Accelerate forward"
            onPointerDown={() => {
              manualInputRef.throttle = 1;
            }}
            onPointerUp={() => {
              manualInputRef.throttle = 0;
            }}
            onPointerLeave={() => {
              manualInputRef.throttle = 0;
            }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-300/50 bg-emerald-950/80 text-emerald-200 shadow-lg backdrop-blur-md active:scale-95"
          >
            <ArrowUp size={26} />
          </button>
        </div>
      </div>
    </div>
  );
};
