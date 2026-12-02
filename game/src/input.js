// Unified input: keyboard (arrows/WASD), mouse steer, touch drag.
// Exposes a single steering target + a key-direction vector + edge-triggered actions.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pointer = { x: canvas.width / 2, y: canvas.height / 2, active: false, down: false };
    this.pressed = new Set(); // edge-triggered, consumed by the game each frame
    this._bind();
  }

  _bind() {
    addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    addEventListener('keyup', (e) => {
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    const toGame = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (this.canvas.width / r.width),
        y: (e.clientY - r.top) * (this.canvas.height / r.height),
      };
    };
    this.canvas.addEventListener('pointermove', (e) => {
      const p = toGame(e);
      this.pointer.x = p.x; this.pointer.y = p.y; this.pointer.active = true;
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      const p = toGame(e);
      this.pointer.x = p.x; this.pointer.y = p.y; this.pointer.active = true; this.pointer.down = true;
      this.pressed.add('pointer');
    });
    addEventListener('pointerup', () => { this.pointer.down = false; });
    this.canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    this.canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  // Steering direction from keys, or null when no movement key is held.
  keyDir() {
    let x = 0, y = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('d')) x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('w')) y -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('s')) y += 1;
    if (x === 0 && y === 0) return null;
    const len = Math.hypot(x, y);
    return { x: x / len, y: y / len };
  }

  wasPressed(name) {
    return this.pressed.has(name);
  }

  endFrame() {
    this.pressed.clear();
  }
}
