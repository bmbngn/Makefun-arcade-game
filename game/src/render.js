// All canvas drawing: night sky, webs, motes, flares, bats, moth, HUD and screens.
// Nothing here changes game state; it only reads it.
import { CFG } from './config.js';

function wingPath(ctx, x, y, angle, flap, size, up) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + (up ? -0.5 : 0.5) * Math.sin(flap) * 0.9);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.9, -size * (up ? 0.9 : 0.5), size * 1.5, 0);
  ctx.quadraticCurveTo(size * 0.8, size * (up ? 0.4 : 0.7), 0, 0);
  ctx.closePath();
  ctx.restore();
}

export class Render {
  constructor(canvas, rng) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    for (let i = 0; i < 130; i++) {
      this.stars.push({
        x: rng() * CFG.W, y: rng() * CFG.H * 0.7,
        r: 0.6 + rng() * 1.6, tw: rng() * Math.PI * 2, sp: 0.5 + rng() * 2,
      });
    }
  }

  drawSky(t) {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, CFG.H);
    g.addColorStop(0, '#0a1030');
    g.addColorStop(0.55, '#141b45');
    g.addColorStop(1, '#241a3d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    for (const s of this.stars) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.tw));
      ctx.fillStyle = '#cfe0ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon, top-left of the playfield (below the HUD band).
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(1120, 130, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2d3ac';
    ctx.beginPath();
    ctx.arc(1106, 120, 9, 0, Math.PI * 2);
    ctx.arc(1134, 142, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWebs(webs, t) {
    const ctx = this.ctx;
    for (const w of webs) {
      ctx.strokeStyle = 'rgba(200, 215, 255, 0.5)';
      ctx.lineWidth = 1.4;
      for (let r = 12; r <= CFG.WEB_RADIUS; r += 11) {
        ctx.beginPath();
        ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        ctx.beginPath();
        ctx.moveTo(w.x, w.y);
        ctx.lineTo(w.x + Math.cos(a) * CFG.WEB_RADIUS, w.y + Math.sin(a) * CFG.WEB_RADIUS);
        ctx.stroke();
      }
      // A tiny spider waits in the middle.
      ctx.fillStyle = '#1a1226';
      ctx.beginPath();
      ctx.arc(w.x, w.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5a5a';
      ctx.beginPath();
      ctx.arc(w.x - 2, w.y - 1, 1.2, 0, Math.PI * 2);
      ctx.arc(w.x + 2, w.y - 1, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawMotes(motes, flares, t) {
    const ctx = this.ctx;
    for (const m of motes) {
      const bob = Math.sin(m.phase) * 3;
      const glow = 10 + Math.sin(m.phase * 2) * 3;
      const grad = ctx.createRadialGradient(m.x, m.y + bob, 1, m.x, m.y + bob, glow + 12);
      grad.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
      grad.addColorStop(0.4, 'rgba(255, 170, 60, 0.45)');
      grad.addColorStop(1, 'rgba(255, 170, 60, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y + bob, glow + 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(m.x, m.y + bob, CFG.MOTE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const f of flares) {
      const blink = 0.6 + 0.4 * Math.sin(f.phase * 2);
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.phase * 0.4);
      ctx.globalAlpha = blink;
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? 22 : 9;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  drawBats(bats, t) {
    const ctx = this.ctx;
    for (const b of bats) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      const flap = Math.sin(b.flap) * 0.8;
      ctx.fillStyle = '#241a2e';
      wingPath(ctx, 0, 0, 0, b.flap, 20, true);
      ctx.fill();
      wingPath(ctx, 0, 0, 0, b.flap, 20, false);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Horned ears.
      ctx.beginPath();
      ctx.moveTo(-6, -6); ctx.lineTo(-9, -14); ctx.lineTo(-2, -8);
      ctx.moveTo(6, -6); ctx.lineTo(9, -14); ctx.lineTo(2, -8);
      ctx.fill();
      // Red eyes — the nearest threat stays readable.
      ctx.fillStyle = '#ff4040';
      ctx.beginPath();
      ctx.arc(6, -3, 2.2, 0, Math.PI * 2);
      ctx.arc(6, 3, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      void flap; void t;
    }
  }

  drawMoth(moth, glow, t) {
    const ctx = this.ctx;
    const blink = moth.invuln > 0 && Math.floor(t * 14) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    // Glow aura grows with the multiplier.
    const aura = 26 + glow * 10;
    const grad = ctx.createRadialGradient(moth.x, moth.y, 4, moth.x, moth.y, aura);
    grad.addColorStop(0, 'rgba(255, 205, 100, 0.5)');
    grad.addColorStop(1, 'rgba(255, 205, 100, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(moth.x, moth.y, aura, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(moth.x, moth.y);
    ctx.rotate(moth.angle);
    // Wings: pale gold, darker tips.
    ctx.fillStyle = '#f2d38a';
    wingPath(ctx, 0, 0, 0, moth.flap, 22, true);
    ctx.fill();
    wingPath(ctx, 0, 0, 0, moth.flap, 22, false);
    ctx.fill();
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath();
    ctx.ellipse(-16, -9, 5, 2.4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(-16, 9, 5, 2.4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Body.
    ctx.fillStyle = '#3d2c12';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head + antennae.
    ctx.fillStyle = '#2a1e0c';
    ctx.beginPath();
    ctx.arc(14, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a1e0c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(16, -3); ctx.quadraticCurveTo(24, -10, 28, -8);
    ctx.moveTo(16, 3); ctx.quadraticCurveTo(24, 10, 28, 8);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawHud(state) {
    const ctx = this.ctx;
    // Top band.
    ctx.fillStyle = 'rgba(6, 8, 24, 0.55)';
    ctx.fillRect(0, 0, CFG.W, 52);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, 52, CFG.W, 2);
    // Lives: wing icons, top-left.
    for (let i = 0; i < 3; i++) {
      const x = 30 + i * 34;
      const y = 26;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = i < state.lives ? '#ffd166' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(10, -11, 15, 0);
      ctx.quadraticCurveTo(9, 8, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Score, top-center, big and readable.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(String(state.score).padStart(6, '0'), CFG.W / 2, 36);
    // Glow multiplier + meter under the score.
    const mult = state.multiplier;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = mult >= 3 ? '#ffd94d' : '#cfe0ff';
    ctx.fillText('GLOW x' + mult, CFG.W / 2, 48);
    // Night, top-right.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#cfe0ff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('NIGHT ' + state.night, CFG.W - 28, 35);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(207, 224, 255, 0.75)';
    ctx.fillText(state.motesThisNight + '/' + state.motesToClearNight() + ' motes', CFG.W - 28, 48);
    ctx.textAlign = 'left';
  }

  drawBanner(banner) {
    if (!banner) return;
    const ctx = this.ctx;
    const a = Math.min(1, banner.t);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(banner.text, CFG.W / 2, CFG.H / 2 - 10);
    ctx.fillStyle = '#cfe0ff';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(banner.sub, CFG.W / 2, CFG.H / 2 + 30);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  drawTitle(best, t) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(6, 8, 24, 0.45)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 96px system-ui, sans-serif';
    ctx.fillText('MOTHFLAME', CFG.W / 2, 300);
    ctx.fillStyle = '#fff6d8';
    ctx.font = '28px system-ui, sans-serif';
    ctx.fillText('Eat the light. Dodge the dark.', CFG.W / 2, 352);
    ctx.fillStyle = '#cfe0ff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Steer with mouse, touch or arrow keys — motes feed your glow,', CFG.W / 2, 420);
    ctx.fillText('but the brighter you burn, the hungrier the bats get.', CFG.W / 2, 448);
    const pulse = 0.65 + 0.35 * Math.sin(t * 3);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('CLICK OR PRESS ENTER TO FLY', CFG.W / 2, 530);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText('BEST  ' + best, CFG.W / 2, 590);
    }
    ctx.textAlign = 'left';
  }

  drawPaused() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(6, 8, 24, 0.6)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('PAUSED', CFG.W / 2, CFG.H / 2);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillStyle = '#cfe0ff';
    ctx.fillText('Press P to keep flying', CFG.W / 2, CFG.H / 2 + 40);
    ctx.textAlign = 'left';
  }

  drawGameOver(state) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(6, 8, 24, 0.72)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('THE LIGHT FADES', CFG.W / 2, 280);
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.fillText(String(state.score), CFG.W / 2, 402);
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillStyle = '#cfe0ff';
    ctx.fillText('FINAL SCORE', CFG.W / 2, 322);
    if (state.isNewBest) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('★ NEW BEST! ★', CFG.W / 2, 452);
    } else if (state.best > 0) {
      ctx.fillStyle = '#cfe0ff';
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText('BEST  ' + state.best, CFG.W / 2, 452);
    }
    ctx.fillStyle = '#cfe0ff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(
      'Survived to Night ' + state.night + '  •  ' + state.motesEaten + ' motes eaten  •  ' + state.flaresEaten + ' flares',
      CFG.W / 2, 500,
    );
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('PRESS R OR TAP TO FLY AGAIN', CFG.W / 2, 580);
    ctx.textAlign = 'left';
  }

  drawFlash(strength) {
    if (strength <= 0) return;
    const ctx = this.ctx;
    ctx.fillStyle = `rgba(255, 70, 70, ${strength * 0.28})`;
    ctx.fillRect(0, 0, CFG.W, CFG.H);
  }

  drawSnared() {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff8a8a';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('SNARED IN THE WEB!', CFG.W / 2, 130);
    ctx.textAlign = 'left';
  }
}
