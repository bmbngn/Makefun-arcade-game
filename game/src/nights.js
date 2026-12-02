// Night banners and particle bursts (score pops, bat hits, flare flashes).
export class Effects {
  constructor() {
    this.particles = [];
    this.banner = null; // { text, sub, t }
    this.flash = 0; // 0..1 screen flash strength
  }

  burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      if (this.particles.length >= 220) break;
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random() * 0.7);
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.5 + Math.random() * 0.4, age: 0, color, size: 2 + Math.random() * 3,
      });
    }
  }

  showBanner(text, sub) {
    this.banner = { text, sub, t: 2.2 };
  }

  hitFlash() {
    this.flash = 0.55;
  }

  flareFlash() {
    this.flash = 0.35;
  }

  update(dt) {
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    if (this.banner) {
      this.banner.t -= dt;
      if (this.banner.t <= 0) this.banner = null;
    }
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.8);
  }
}
