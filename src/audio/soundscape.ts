import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
// One shared AudioContext for ambient music and one-shot cues so the door chime,
// memory arrival sparkle and finale fanfare all respect the same mute state.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function audioConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return (
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ??
    null
  );
}

export function ensureAudio(): { ctx: AudioContext; master: GainNode } | null {
  const Ctor = audioConstructor();
  if (!Ctor) return null;
  if (!ctx || ctx.state === "closed") {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  return { ctx, master: master as GainNode };
}

/** Must be called from a user gesture (click / pointer down) to unlock mobile audio. */
export function unlockAudio(): void {
  const audio = ensureAudio();
  if (!audio) return;
  if (audio.ctx.state === "suspended") {
    void audio.ctx.resume();
  }
}

interface ToneOptions {
  freq: number;
  at?: number;
  duration?: number;
  gain?: number;
  type?: OscillatorType;
  slideTo?: number;
}

function tone({ freq, at = 0, duration = 0.4, gain = 0.06, type = "sine", slideTo }: ToneOptions): void {
  if (!useJourneyStore.getState().audioOn) return;
  const audio = ensureAudio();
  if (!audio) return;

  const start = audio.ctx.currentTime + at;
  const osc = audio.ctx.createOscillator();
  const env = audio.ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);

  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + 0.025);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(env);
  env.connect(audio.master);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

/** Warm three-note rise when the garden doors swing open. */
export function playDoorChime(): void {
  tone({ freq: 523.25, duration: 0.5, gain: 0.07 });
  tone({ freq: 659.25, at: 0.12, duration: 0.5, gain: 0.06, type: "triangle" });
  tone({ freq: 783.99, at: 0.24, duration: 0.7, gain: 0.055, type: "sine" });
}

/** Soft crystalline cue when a memory crystal is reached. */
export function playMemoryChime(): void {
  tone({ freq: 659.25, duration: 0.4, gain: 0.05 });
  tone({ freq: 987.77, at: 0.1, duration: 0.5, gain: 0.04, type: "triangle" });
  tone({ freq: 1318.51, at: 0.22, duration: 0.35, gain: 0.025, type: "sine" });
}

/** Celebration fanfare for the candle blowout. */
export function playCandleFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    tone({ freq, at: i * 0.11, duration: 0.55, gain: 0.06, type: "triangle" });
  });
  tone({ freq: 261.63, duration: 1.1, gain: 0.05, type: "sine" });
  tone({ freq: 1567.98, at: 0.5, duration: 0.7, gain: 0.03, type: "sine" });
}
