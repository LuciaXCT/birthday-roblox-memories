// brokie was here >:3 | @quieterdown! | 6767 gng
class PixelAudio {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private isPlayingBgm = false;
  private step = 0;

  private ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playTone(freq: number, duration = 0.14, type: OscillatorType = "square", gainVal = 0.06, delay = 0) {
    try {
      const ctx = this.ensureCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration);
    } catch {
      // ignore audio context errors before user gesture
    }
  }

  playDoorOpen() {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => this.playTone(n, 0.28, "triangle", 0.08, i * 0.09));
  }

  playJump() {
    this.playTone(320, 0.08, "square", 0.04, 0);
    this.playTone(520, 0.1, "square", 0.04, 0.05);
  }

  playMemoryUnlock() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) =>
      this.playTone(n, 0.18, "triangle", 0.07, i * 0.06)
    );
  }

  toggleBgm(): boolean {
    if (this.isPlayingBgm) {
      if (this.bgmTimer) window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
      this.isPlayingBgm = false;
      return false;
    }

    this.ensureCtx();
    this.isPlayingBgm = true;
    // Cozy 8-bit birthday / pixel plaza melody
    const melody = [
      392, 392, 440, 392, 523.25, 493.88, 0,
      392, 392, 440, 392, 587.33, 523.25, 0,
      392, 392, 783.99, 659.25, 523.25, 493.88, 440,
      698.46, 698.46, 659.25, 523.25, 587.33, 523.25, 0,
    ];
    this.step = 0;
    this.bgmTimer = window.setInterval(() => {
      const freq = melody[this.step % melody.length];
      if (freq > 0) {
        this.playTone(freq, 0.24, "triangle", 0.045, 0);
      }
      this.step++;
    }, 320);
    return true;
  }
}

export const pixelAudio = new PixelAudio();
