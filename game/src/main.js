// MOTHFLAME — game loop, collisions, night flow, screens and screenshot staging.
// One rule: steer the moth, eat the light, dodge the bats. Glow is the risk dial.
import { CFG } from './config.js';
import { clamp, makeRng } from './random.js';
import { Input } from './input.js';
import { Sfx } from './audio.js';
import { State } from './state.js';
import { Moth } from './moth.js';
import { Bats } from './bats.js';
import { Motes } from './motes.js';
import { Effects } from './nights.js';
import { Render } from './render.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot') || '';

const rng = makeRng(seed);
const input = new Input(canvas);
const sfx = new Sfx();
const state = new State();
const moth = new Moth();
const bats = new Bats(rng);
const motes = new Motes(rng);
const fx = new Effects();
const render = new Render(canvas, rng);

let screen = 'title'; // title | playing | paused | over
let t = 0;
let frozen = false;
let demoBest = 0;
let titleT = 0;

// Title-screen ambient: the moth drifts in a slow loop around a lantern,
// kept to the lower-right so it never crosses the title text.
let demoAngle = 0;
function demoMoth(dt) {
  demoAngle += dt * 0.45;
  const cx = 980 + Math.cos(demoAngle) * 230;
  const cy = 620 + Math.sin(demoAngle * 2) * 70;
  const dx = cx - moth.x;
  const dy = cy - moth.y;
  const d = Math.hypot(dx, dy) || 1;
  moth.vx = (dx / d) * 120;
  moth.vy = (dy / d) * 120;
  moth.x += moth.vx * dt;
  moth.y += moth.vy * dt;
  moth.angle = Math.atan2(moth.vy, moth.vx);
  moth.flap += dt * 12;
}

function startGame() {
  state.reset();
  moth.reset();
  bats.reset();
  motes.reset(state.night);
  fx.particles = [];
  fx.banner = null;
  screen = 'playing';
  sfx.unlock();
}

function gameOver() {
  screen = 'over';
  sfx.over();
  fx.burst(moth.x, moth.y, '#ffd166', 40, 260);
}

// Autopilot for screenshot staging: chase the nearest mote, flee close bats.
function autopilot(dt) {
  let target = null;
  let best = Infinity;
  for (const m of motes.motes) {
    const d = (m.x - moth.x) ** 2 + (m.y - moth.y) ** 2;
    if (d < best) { best = d; target = m; }
  }
  let sx = 0, sy = 0;
  if (target) {
    sx = target.x - moth.x;
    sy = target.y - moth.y;
  }
  for (const b of bats.list) {
    const dx = moth.x - b.x;
    const dy = moth.y - b.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < 120 * 120) {
      const d = Math.sqrt(d2) || 1;
      sx += (dx / d) * 400;
      sy += (dy / d) * 400;
    }
  }
  const len = Math.hypot(sx, sy);
  if (len > 1) {
    moth.vx += (sx / len) * CFG.MOTH_ACCEL * dt;
    moth.vy += (sy / len) * CFG.MOTH_ACCEL * dt;
    const sp = Math.hypot(moth.vx, moth.vy);
    if (sp > CFG.MOTH_MAX_SPEED) {
      moth.vx = (moth.vx / sp) * CFG.MOTH_MAX_SPEED;
      moth.vy = (moth.vy / sp) * CFG.MOTH_MAX_SPEED;
    }
    moth.angle = Math.atan2(moth.vy, moth.vx);
  }
  // Position integration happens in moth.update, called by the staging loop.
}

function steerTarget() {
  const kd = input.keyDir();
  if (kd) return kd;
  if (input.pointer.active) {
    const dx = input.pointer.x - moth.x;
    const dy = input.pointer.y - moth.y;
    const d = Math.hypot(dx, dy);
    if (d > 12) return { x: dx / d, y: dy / d };
  }
  return null;
}

function update(dt) {
  if (screen === 'title') {
    titleT += dt;
    demoMoth(dt);
    if (input.wasPressed('Enter') || input.wasPressed(' ') || input.wasPressed('pointer')) {
      startGame();
    }
    return;
  }
  if (screen === 'over') {
    if (input.wasPressed('r') || input.wasPressed('R') || input.wasPressed('Enter') || input.wasPressed('pointer')) {
      startGame();
    }
    return;
  }
  if (screen !== 'playing') return;

  // Glow slowly cools when you stop eating.
  state.glow = Math.max(0, state.glow - CFG.GLOW_DECAY * dt);

  moth.update(dt, steerTarget(), false);
  bats.update(dt, moth, state.night, state.glow);
  motes.update(dt);
  fx.update(dt);

  // Eat a mote: score pays the glow multiplier.
  const eaten = motes.moteEaten(moth);
  if (eaten) {
    const pts = state.addMote();
    state.addScore(pts);
    sfx.eat(state.multiplier);
    fx.burst(eaten.x, eaten.y, '#ffd166', 10, 140);
  }
  const flare = motes.flareEaten(moth);
  if (flare) {
    const pts = state.addFlare();
    state.addScore(pts);
    sfx.flare();
    fx.flareFlash();
    fx.burst(flare.x, flare.y, '#ffd94d', 26, 220);
    bats.scareAll();
  }
  // Web snare: you slow down and your glow drains — and bats close in.
  if (moth.snared <= 0 && motes.webTouching(moth)) {
    moth.snared = CFG.WEB_SNARE_SEC;
    moth.snareEscape = 0;
    state.glow = Math.max(0, state.glow - 0.5);
    sfx.snare();
  }
  // Bat hit: lose a life, lose half your glow, brief invulnerability.
  if (moth.vulnerable) {
    const bat = bats.hitting(moth);
    if (bat) {
      bats.remove(bat);
      sfx.hit();
      fx.hitFlash();
      fx.burst(moth.x, moth.y, '#ff5a5a', 22, 200);
      const dead = state.loseLife();
      moth.invuln = CFG.INVULN_SEC;
      if (dead) {
        gameOver();
        return;
      }
    }
  }
  // Night cleared: banner, harder night, fresh webs.
  if (state.nightCleared()) {
    state.advanceNight();
    motes.placeWebs(state.night);
    fx.showBanner('NIGHT ' + state.night, 'The bats fly faster now');
    sfx.night();
  }
}

function draw() {
  render.drawSky(t);
  render.drawWebs(motes.webs, t);
  render.drawMotes(motes.motes, motes.flares, t);
  if (screen !== 'title') render.drawBats(bats.list, t);
  if (screen !== 'over') render.drawMoth(moth, state.glow, t); // the moth is gone once the light fades
  render.drawParticles(fx.particles);
  if (screen !== 'title') render.drawHud(state);
  render.drawBanner(fx.banner);
  if (moth.snared > 0 && screen === 'playing') render.drawSnared();
  if (screen === 'title') render.drawTitle(Math.max(state.best, demoBest), t);
  if (screen === 'paused') render.drawPaused();
  if (screen === 'over') render.drawGameOver(state);
  render.drawFlash(fx.flash);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  t += dt;
  if (!frozen) update(dt);
  draw();
  if (input.wasPressed('p') || input.wasPressed('P')) {
    if (screen === 'playing') screen = 'paused';
    else if (screen === 'paused') screen = 'playing';
  }
  if (input.wasPressed('m') || input.wasPressed('M')) sfx.toggleMute();
  input.endFrame();
  requestAnimationFrame(frame);
}

// ---- screenshot staging: ?shot=title|play|night|end&seed=N -----------------
// Real renders of the game's own code, staged deterministically for the dossier.
function stageShot() {
  if (!shot) return;
  if (shot === 'title') {
    demoBest = 1240;
    return;
  }
  startGame();
  if (shot === 'play') {
    state.glow = 2.4;
    state.addScore(860);
    state.motesEaten = 34;
    setTimeout(() => { frozen = true; }, 6000);
    const step = setInterval(() => {
      if (frozen) { clearInterval(step); return; }
      autopilot(0.016);
      moth.update(0.016, null, false);
      bats.update(0.016, moth, state.night, state.glow);
      motes.update(0.016);
      fx.update(0.016);
      const eaten = motes.moteEaten(moth);
      if (eaten) state.addScore(state.addMote());
    }, 16);
    return;
  }
  if (shot === 'night') {
    state.night = 3;
    state.glow = 3.1;
    state.addScore(2140);
    state.motesEaten = 61;
    motes.placeWebs(3);
    for (let i = 0; i < 4; i++) bats.spawn(3);
    setTimeout(() => { frozen = true; }, 4000);
    const step = setInterval(() => {
      if (frozen) { clearInterval(step); return; }
      autopilot(0.016);
      moth.update(0.016, null, false);
      bats.update(0.016, moth, state.night, state.glow);
      motes.update(0.016);
      fx.update(0.016);
    }, 16);
    return;
  }
  if (shot === 'end') {
    state.addScore(1240);
    state.motesEaten = 47;
    state.night = 2;
    state.lives = 0;
    state.isNewBest = true;
    gameOver();
  }
}

stageShot();
requestAnimationFrame(frame);
addEventListener('blur', () => {
  if (screen === 'playing') screen = 'paused';
});

// ---- test/debug API (used by the playtest harness only) ----------------------
window.__moth = {
  state() {
    return {
      screen, score: state.score, lives: state.lives, night: state.night,
      glow: state.glow, multiplier: state.multiplier, best: state.best,
      motes: motes.motes.length, flares: motes.flares.length,
      bats: bats.list.length, webs: motes.webs.length,
      mothX: Math.round(moth.x), mothY: Math.round(moth.y),
      mote0: motes.motes[0] ? { x: Math.round(motes.motes[0].x), y: Math.round(motes.motes[0].y) } : null,
      frozen,
    };
  },
  start() { startGame(); },
  setGlow(v) { state.glow = v; },
  addScore(n) { state.addScore(n); },
  spawnBat() { bats.spawn(state.night); },
  skipToNight(n) {
    state.night = n;
    state.motesThisNight = 0;
    motes.placeWebs(n);
  },
  forceGameOver() {
    state.lives = 0;
    gameOver();
  },
  setPos(x, y) { moth.x = x; moth.y = y; moth.vx = 0; moth.vy = 0; },
  freeze() { frozen = true; },
};
