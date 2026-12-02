// Lantern motes (score), golden flares (risk/reward) and spider webs (snares).
import { CFG } from './config.js';
import { dist2, range } from './random.js';

export class Motes {
  constructor(rng) {
    this.rng = rng;
    this.motes = [];
    this.flares = [];
    this.webs = [];
    this.flareTimer = CFG.FLARE_EVERY_SEC;
  }

  reset(night) {
    this.motes = [];
    this.flares = [];
    this.flareTimer = CFG.FLARE_EVERY_SEC;
    this.placeWebs(night);
    for (let i = 0; i < 7; i++) this.spawnMote();
  }

  placeWebs(night) {
    this.webs = [];
    const count = 2 + Math.floor(night / 2);
    const spots = [
      { x: 90, y: 150 }, { x: CFG.W - 90, y: 150 },
      { x: 90, y: CFG.H - 90 }, { x: CFG.W - 90, y: CFG.H - 90 },
      { x: CFG.W / 2, y: 130 }, { x: CFG.W / 2, y: CFG.H - 80 },
    ];
    for (let i = 0; i < count; i++) {
      const s = spots[(i * 2 + (night % 2)) % spots.length];
      this.webs.push({ x: s.x + range(this.rng, -30, 30), y: s.y + range(this.rng, -20, 20) });
    }
  }

  spawnMote() {
    this.motes.push({
      x: range(this.rng, 60, CFG.W - 60),
      y: range(this.rng, 110, CFG.H - 60),
      phase: this.rng() * Math.PI * 2,
      drift: range(this.rng, -CFG.MOTE_DRIFT, CFG.MOTE_DRIFT),
      pulse: range(this.rng, 0.6, 1.4),
    });
  }

  spawnFlare() {
    // Flares appear near a web: the big prize sits next to the danger.
    const web = this.webs[Math.floor(this.rng() * this.webs.length)] || { x: CFG.W / 2, y: CFG.H / 2 };
    this.flares.push({
      x: web.x + range(this.rng, -110, 110),
      y: web.y + range(this.rng, -70, 70),
      phase: this.rng() * Math.PI * 2,
      ttl: 8,
    });
  }

  update(dt) {
    for (const m of this.motes) {
      m.phase += dt * m.pulse;
      m.x += m.drift * dt;
      if (m.x < 50) { m.x = 50; m.drift = Math.abs(m.drift); }
      if (m.x > CFG.W - 50) { m.x = CFG.W - 50; m.drift = -Math.abs(m.drift); }
    }
    for (const f of this.flares) {
      f.phase += dt * 3;
      f.ttl -= dt;
    }
    this.flares = this.flares.filter((f) => f.ttl > 0);
    this.flareTimer -= dt;
    if (this.flareTimer <= 0) {
      this.spawnFlare();
      this.flareTimer = CFG.FLARE_EVERY_SEC;
    }
    while (this.motes.length < 7) this.spawnMote();
  }

  moteEaten(moth) {
    const r = CFG.MOTE_RADIUS + CFG.MOTH_RADIUS + 6;
    for (const m of this.motes) {
      if (dist2(m.x, m.y, moth.x, moth.y) < r * r) {
        this.motes = this.motes.filter((o) => o !== m);
        this.spawnMote();
        return m;
      }
    }
    return null;
  }

  flareEaten(moth) {
    const r = CFG.MOTE_RADIUS + 8 + CFG.MOTH_RADIUS + 6;
    for (const f of this.flares) {
      if (dist2(f.x, f.y, moth.x, moth.y) < r * r) {
        this.flares = this.flares.filter((o) => o !== f);
        return f;
      }
    }
    return null;
  }

  webTouching(moth) {
    const r = CFG.WEB_RADIUS + CFG.MOTH_RADIUS - 14;
    for (const w of this.webs) {
      if (dist2(w.x, w.y, moth.x, moth.y) < r * r) return w;
    }
    return null;
  }
}
