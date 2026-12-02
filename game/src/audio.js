// Synthesized sound effects — WebAudio oscillators only, no audio files.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  unlock() {
    this._ensure();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freqA, freqB, dur, type, vol) {
    if (this.muted) return;
    const ctx = this._ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqB), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  eat(mult) {
    const base = 660 + Math.min(4, mult - 1) * 110;
    this._tone(base, base * 1.5, 0.09, 'sine', 0.16);
  }

  flare() {
    this._tone(523, 523, 0.09, 'triangle', 0.18);
    setTimeout(() => this._tone(659, 659, 0.09, 'triangle', 0.18), 70);
    setTimeout(() => this._tone(784, 1046, 0.16, 'triangle', 0.2), 140);
  }

  hit() {
    this._tone(180, 55, 0.28, 'sawtooth', 0.22);
  }

  snare() {
    this._tone(300, 140, 0.22, 'square', 0.1);
  }

  night() {
    this._tone(392, 392, 0.12, 'triangle', 0.16);
    setTimeout(() => this._tone(523, 523, 0.2, 'triangle', 0.16), 120);
  }

  over() {
    this._tone(392, 392, 0.18, 'triangle', 0.16);
    setTimeout(() => this._tone(311, 311, 0.18, 'triangle', 0.16), 180);
    setTimeout(() => this._tone(233, 175, 0.4, 'triangle', 0.18), 360);
  }
}
