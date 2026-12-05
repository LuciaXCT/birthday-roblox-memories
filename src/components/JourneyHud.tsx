import React, { useEffect, useRef } from "react";
import { Compass, Navigation } from "lucide-react";
import { driveTelemetry } from "../scene/VehicleRig";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
const STOPS = [
  { label: "Stop 1", at: 0.25 },
  { label: "Stop 2", at: 0.5 },
  { label: "Stop 3", at: 0.75 },
  { label: "Gazebo", at: 1 },
];

export const JourneyHud: React.FC = () => {
  const stage = useJourneyStore((s) => s.stage);
  const mode = useJourneyStore((s) => s.mode);
  const currentMemory = useJourneyStore((s) => s.currentMemory);
  const setMode = useJourneyStore((s) => s.setMode);

  const fillRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (stage !== "memory-lane" && stage !== "finale") return;
    let raf = 0;
    const paint = () => {
      const raw = stage === "finale" ? 1 : driveTelemetry.progress;
      const p = Math.max(0, Math.min(1, raw));
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`;
      if (percentRef.current) percentRef.current.textContent = `${Math.round(p * 100)}%`;
      raf = window.requestAnimationFrame(paint);
    };
    paint();
    return () => window.cancelAnimationFrame(raf);
  }, [stage]);

  if (stage !== "memory-lane" && stage !== "finale") return null;

  const reached = stage === "finale" ? 4 : currentMemory;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex justify-center px-3 md:top-3">
      <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-amber-300/40 bg-slate-950/80 px-4 py-2.5 text-slate-100 shadow-xl backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200">
            Memory Lane
          </span>
          <span ref={percentRef} className="text-[11px] font-semibold tabular-nums text-amber-100/80">
            0%
          </span>
          {stage === "memory-lane" ? (
            <button
              type="button"
              onClick={() => setMode(mode === "guided" ? "manual" : "guided")}
              aria-label={`Switch to ${mode === "guided" ? "manual" : "guided"} driving`}
              className="flex min-h-9 items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[11px] font-semibold text-amber-100 transition hover:bg-amber-300/20"
            >
              {mode === "guided" ? <Compass size={13} /> : <Navigation size={13} />}
              {mode === "guided" ? "Guided" : "Manual"}
            </button>
          ) : (
            <span className="rounded-full bg-rose-400/20 px-3 py-1 text-[11px] font-semibold text-rose-100">
              Finale
            </span>
          )}
        </div>

        <div className="relative mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            ref={fillRef}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-rose-400"
            style={{ transform: "scaleX(0)" }}
          />
        </div>

        <ol className="mt-2 flex items-center justify-between gap-1">
          {STOPS.map((stop, idx) => {
            const done = reached >= idx + 1;
            return (
              <li key={stop.label} className="flex flex-1 flex-col items-center gap-0.5">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${done ? "bg-amber-300" : "bg-white/25"}`}
                />
                <span
                  className={`text-[10px] font-semibold tracking-wide ${
                    done ? "text-amber-100" : "text-slate-400"
                  }`}
                >
                  {stop.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};
