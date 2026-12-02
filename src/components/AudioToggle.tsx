import React, { useEffect, useRef } from "react";
import { Music, VolumeX } from "lucide-react";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const AudioToggle: React.FC = () => {
  const audioOn = useJourneyStore((s) => s.audioOn);
  const toggleAudio = useJourneyStore((s) => s.toggleAudio);
  const setAudioOn = useJourneyStore((s) => s.setAudioOn);

  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const stepRef = useRef(0);

  const customUrl = import.meta.env.VITE_AUDIO_URL as string | undefined;

  useEffect(() => {
    const onVis = () => {
      if (document.hidden && audioOn) {
        setAudioOn(false);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [audioOn, setAudioOn]);

  useEffect(() => {
    if (customUrl) {
      if (!audioElRef.current) {
        const el = new Audio(customUrl);
        el.loop = true;
        audioElRef.current = el;
      }
      if (audioOn) audioElRef.current.play().catch(() => {});
      else audioElRef.current.pause();
      return () => {
        audioElRef.current?.pause();
      };
    }

    if (audioOn) {
      if (!ctxRef.current) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctxRef.current = new Ctx();
      }
      if (ctxRef.current.state === "suspended") {
        ctxRef.current.resume().catch(() => {});
      }

      const melody = [
        392, 392, 440, 392, 523.25, 493.88, 0,
        392, 392, 440, 392, 587.33, 523.25, 0,
        392, 392, 783.99, 659.25, 523.25, 493.88, 440,
        698.46, 698.46, 659.25, 523.25, 587.33, 523.25, 0,
      ];

      timerRef.current = window.setInterval(() => {
        const ctx = ctxRef.current;
        if (!ctx) return;
        const freq = melody[stepRef.current % melody.length];
        stepRef.current++;
        if (freq > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          gain.gain.setValueAtTime(0.001, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.34);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.35);
        }
      }, 380);
    } else if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [audioOn, customUrl]);

  return (
    <button
      type="button"
      onClick={toggleAudio}
      aria-label="Toggle ambient music"
      className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-amber-300/40 bg-slate-950/75 px-3 text-xs font-semibold text-amber-100 shadow-lg backdrop-blur-md transition hover:bg-slate-900"
    >
      {audioOn ? <Music size={16} className="text-amber-300" /> : <VolumeX size={16} className="text-slate-400" />}
      <span className="hidden sm:inline">{audioOn ? "Music On" : "Music Off"}</span>
    </button>
  );
};
