// brokie was here >:3 | @quieterdown! | 6767 gng
class GardenAudio {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private isPlayingBgm = false;
  private step = 0;

  private ensureCtx(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playTone(freq: number, duration = 0.22, type: OscillatorType = "sine", gainVal = 0.05, delay = 0) {
    try {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
      gain.gain.linearRampToValueAtTime(gainVal, ctx.currentTime + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration);
    } catch {
      // ignore audio errors before user gesture
    }
  }

  playDoorOpen() {
    [329.63, 415.3, 493.88, 659.25, 830.61].forEach((n, i) =>
      this.playTone(n, 0.45, "triangle", 0.06, i * 0.11)
    );
  }

  playArchChime() {
    [523.25, 659.25, 783.99, 987.77].forEach((n, i) =>
      this.playTone(n, 0.32, "sine", 0.055, i * 0.07)
    );
  }

  playFirework() {
    [587.33, 739.99, 880, 1174.66].forEach((n, i) =>
      this.playTone(n, 0.35, "triangle", 0.06, i * 0.06)
    );
  }

  toggleBgm(): boolean {
    if (this.isPlayingBgm) {
      if (this.bgmTimer) window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
      this.isPlayingBgm = false;
      return false;
    }

    if (!this.ensureCtx()) return false;
    this.isPlayingBgm = true;
    const notes = [
      392, 392, 440, 392, 523.25, 493.88, 0,
      392, 392, 440, 392, 587.33, 523.25, 0,
      392, 392, 783.99, 659.25, 523.25, 493.88, 440,
      698.46, 698.46, 659.25, 523.25, 587.33, 523.25, 0,
    ];
    this.step = 0;
    this.bgmTimer = window.setInterval(() => {
      const f = notes[this.step % notes.length]!;
      if (f > 0) this.playTone(f, 0.36, "sine", 0.038, 0);
      this.step++;
    }, 360);
    return true;
  }
}

export const gardenAudio = new GardenAudio();
