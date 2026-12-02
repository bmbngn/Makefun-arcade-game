// Run state: score, lives, night, glow, best score. No rendering here.
import { CFG } from './config.js';

export class State {
  constructor() {
    this.reset();
    this.best = 0;
    try {
      this.best = Number(localStorage.getItem('mothflame-best') || 0) || 0;
    } catch {
      this.best = 0;
    }
  }

  reset() {
    this.score = 0;
    this.lives = CFG.LIVES;
    this.night = 1;
    this.glow = 0; // 0..GLOW_MAX, each whole point is +1 multiplier
    this.motesEaten = 0;
    this.motesThisNight = 0;
    this.flaresEaten = 0;
    this.batsDodged = 0;
    this.isNewBest = false;
  }

  get multiplier() {
    return 1 + Math.floor(this.glow);
  }

  addMote() {
    this.motesEaten += 1;
    this.motesThisNight += 1;
    this.glow = Math.min(CFG.GLOW_MAX, this.glow + CFG.GLOW_PER_MOTE);
    return CFG.MOTE_BASE_VALUE * this.multiplier;
  }

  addFlare() {
    this.flaresEaten += 1;
    return CFG.FLARE_VALUE * this.multiplier;
  }

  addScore(n) {
    this.score += n;
    if (this.score > this.best) {
      this.best = this.score;
      this.isNewBest = true;
      try {
        localStorage.setItem('mothflame-best', String(this.best));
      } catch { /* storage blocked: best lives for this run only */ }
    }
  }

  loseLife() {
    this.lives -= 1;
    this.glow = Math.floor(this.glow / 2);
    return this.lives <= 0;
  }

  motesToClearNight() {
    return CFG.MOTES_PER_NIGHT_BASE + CFG.MOTES_PER_NIGHT_STEP * this.night;
  }

  nightCleared() {
    return this.motesThisNight >= this.motesToClearNight();
  }

  advanceNight() {
    this.night += 1;
    this.motesThisNight = 0;
    this.addScore(CFG.NIGHT_CLEAR_BONUS * (this.night - 1));
  }
}
