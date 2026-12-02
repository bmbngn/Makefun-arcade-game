// The moth: steering physics, glow, snare and invulnerability timers.
import { CFG } from './config.js';
import { clamp } from './random.js';

export class Moth {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = CFG.W / 2;
    this.y = CFG.H / 2 + 80;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2;
    this.flap = 0;
    this.invuln = 0;
    this.snared = 0;
    this.snareEscape = 0;
  }

  update(dt, steer, snaredNow) {
    // steer: {x, y} desired direction, or null to coast.
    if (this.snared > 0) {
      this.snared -= dt;
      this.snareEscape += dt;
      this.vx *= 0.86;
      this.vy *= 0.86;
    } else if (steer) {
      this.vx += steer.x * CFG.MOTH_ACCEL * dt;
      this.vy += steer.y * CFG.MOTH_ACCEL * dt;
      const sp = Math.hypot(this.vx, this.vy);
      if (sp > CFG.MOTH_MAX_SPEED) {
        this.vx = (this.vx / sp) * CFG.MOTH_MAX_SPEED;
        this.vy = (this.vy / sp) * CFG.MOTH_MAX_SPEED;
      }
      this.angle = Math.atan2(this.vy, this.vx);
    } else {
      this.vx -= this.vx * CFG.MOTH_DRAG * dt;
      this.vy -= this.vy * CFG.MOTH_DRAG * dt;
    }
    this.x = clamp(this.x + this.vx * dt, 20, CFG.W - 20);
    this.y = clamp(this.y + this.vy * dt, 60, CFG.H - 20);
    if (this.x <= 20 || this.x >= CFG.W - 20) this.vx *= -0.4;
    if (this.y <= 60 || this.y >= CFG.H - 20) this.vy *= -0.4;
    const speed = Math.hypot(this.vx, this.vy);
    this.flap += dt * (6 + speed / 28);
    if (this.invuln > 0) this.invuln -= dt;
    if (snaredNow) {
      this.snared = CFG.WEB_SNARE_SEC;
      this.snareEscape = 0;
    }
  }

  get speed() {
    return Math.hypot(this.vx, this.vy);
  }

  get vulnerable() {
    return this.invuln <= 0;
  }
}
