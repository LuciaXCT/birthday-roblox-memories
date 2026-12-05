import React, { useEffect, useRef } from "react";
import { Music, VolumeX } from "lucide-react";
import { ensureAudio, unlockAudio } from "../audio/soundscape";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
const MELODY = [
  392, 392, 440, 392, 523.25, 493.88, 0,
  392, 392, 440, 392, 587.33, 523.25, 0,
  392, 392, 783.99, 659.25, 523.25, 493.88, 440,
  698.46, 698.46, 659.25, 523.25, 587.33, 523.25, 0,
];

export const AudioToggle: React.FC = () => {
  const audioOn = useJourneyStore((s) => s.audioOn);
  const toggleAudio = useJourneyStore((s) => s.toggleAudio);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const customUrl = import.meta.env.VITE_AUDIO_URL as string | undefined;

  useEffect(() => {
    if (!audioOn) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      audioElRef.current?.pause();
      return;
    }

    unlockAudio();

    if (customUrl) {
      if (!audioElRef.current) {
        const el = new Audio(customUrl);
        el.loop = true;
        audioElRef.current = el;
      }
      void audioElRef.current.play().catch(() => {});
      return () => {
        audioElRef.current?.pause();
      };
    }

    const audio = ensureAudio();
    if (!audio) return;

    const startAmbient = () => {
      if (timerRef.current) return;
      timerRef.current = window.setInterval(() => {
        const freq = MELODY[stepRef.current % MELODY.length];
        stepRef.current += 1;
        if (freq <= 0) return;

        const ctx = audio.ctx;
        if (ctx.state === "closed") return;
        const start = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.035, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
        osc.connect(gain);
        gain.connect(audio.master);
        osc.start(start);
        osc.stop(start + 0.36);
      }, 380);
    };

    startAmbient();

    const onVisibility = () => {
      if (document.hidden) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        void audio.ctx.suspend();
      } else {
        if (audio.ctx.state === "suspended") void audio.ctx.resume();
        startAmbient();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [audioOn, customUrl]);

  return (
    <button
      type="button"
      onClick={() => {
        if (!audioOn) unlockAudio();
        toggleAudio();
      }}
      aria-label={audioOn ? "Mute ambient music" : "Play ambient music"}
      aria-pressed={audioOn}
      className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-amber-300/40 bg-slate-950/75 px-3 text-xs font-semibold text-amber-100 shadow-lg backdrop-blur-md transition hover:bg-slate-900"
    >
      {audioOn ? (
        <Music size={16} className="text-amber-300" />
      ) : (
        <VolumeX size={16} className="text-slate-400" />
      )}
      <span className="hidden sm:inline">{audioOn ? "Music On" : "Music Off"}</span>
    </button>
  );
};
