// Bats: spawn at the edges, steer toward the moth with a turn limit and wobble.
// More glow and higher nights make them faster and more numerous.
import { CFG } from './config.js';
import { clamp, dist2, range } from './random.js';

export class Bats {
  constructor(rng) {
    this.rng = rng;
    this.list = [];
    this.spawnTimer = 1.2;
    this.scareTimer = 0;
  }

  reset() {
    this.list = [];
    this.spawnTimer = 1.2;
    this.scareTimer = 0;
  }

  maxAlive(night) {
    return CFG.BAT_MAX_BASE + night;
  }

  spawnInterval(night) {
    return Math.max(CFG.BAT_SPAWN_MIN, CFG.BAT_SPAWN_BASE - CFG.BAT_SPAWN_PER_NIGHT * night);
  }

  spawn(night) {
    const edge = Math.floor(this.rng() * 4);
    let x, y;
    if (edge === 0) { x = range(this.rng, 0, CFG.W); y = -30; }
    else if (edge === 1) { x = range(this.rng, 0, CFG.W); y = CFG.H + 30; }
    else if (edge === 2) { x = -30; y = range(this.rng, 80, CFG.H); }
    else { x = CFG.W + 30; y = range(this.rng, 80, CFG.H); }
    this.list.push({
      x, y, vx: 0, vy: 0,
      angle: this.rng() * Math.PI * 2,
      wobble: this.rng() * Math.PI * 2,
      flap: this.rng() * 10,
      speed: CFG.BAT_BASE_SPEED + CFG.BAT_SPEED_PER_NIGHT * night,
    });
  }

  scareAll() {
    this.scareTimer = 3;
  }

  update(dt, moth, night, glow) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.list.length < this.maxAlive(night)) {
      this.spawn(night);
      this.spawnTimer = this.spawnInterval(night);
    }
    if (this.scareTimer > 0) this.scareTimer -= dt;
    const fleeing = this.scareTimer > 0;
    for (const b of this.list) {
      const dx = moth.x - b.x;
      const dy = moth.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      // Desired heading: toward the moth, or away from it while scared.
      let want = Math.atan2(dy, dx);
      if (fleeing) want = Math.atan2(-dy, -dx);
      // Turn limit + wobble so bats feel alive, not homing missiles.
      let diff = want - b.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      b.angle += clamp(diff, -2.6 * dt, 2.6 * dt);
      b.wobble += dt * 5;
      const speed = b.speed + glow * CFG.BAT_GLOW_SPEED;
      const wob = Math.sin(b.wobble) * 0.35;
      b.vx = Math.cos(b.angle + wob) * speed;
      b.vy = Math.sin(b.angle + wob) * speed;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.flap += dt * 14;
    }
    // Cull bats that flew far off-screen.
    this.list = this.list.filter((b) => b.x > -120 && b.x < CFG.W + 120 && b.y > -120 && b.y < CFG.H + 120);
  }

  // First bat touching the moth, or null.
  hitting(moth) {
    const r = CFG.BAT_RADIUS + CFG.MOTH_RADIUS - 4;
    for (const b of this.list) {
      if (dist2(b.x, b.y, moth.x, moth.y) < r * r) return b;
    }
    return null;
  }

  remove(bat) {
    this.list = this.list.filter((b) => b !== bat);
  }

  // Bats the flare scared off-screen count as dodged.
  clearFar() {
    const before = this.list.length;
    this.list = this.list.filter((b) => b.x > -40 && b.x < CFG.W + 40 && b.y > -40 && b.y < CFG.H + 40);
    return before - this.list.length;
  }
}
