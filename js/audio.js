class SoundFX {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  tone(freq, duration = 0.12, type = "sine", gainVal = 0.12) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  align() {
    this.tone(520, 0.1, "triangle", 0.14);
    setTimeout(() => this.tone(780, 0.16, "triangle", 0.14), 70);
  }

  lever() {
    this.tone(320, 0.14, "square", 0.1);
  }

  hit() {
    this.tone(110, 0.25, "sawtooth", 0.18);
  }

  win() {
    this.tone(440, 0.12, "triangle", 0.15);
    setTimeout(() => this.tone(554, 0.12, "triangle", 0.15), 90);
    setTimeout(() => this.tone(659, 0.22, "triangle", 0.15), 180);
  }
}

export const sfx = new SoundFX();
