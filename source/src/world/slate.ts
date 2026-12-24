/* A slab of slate on the page's pixel grid. It has layers, chips along its edges and a face that takes the lantern's light
   in flat steps, like every other stone here. Words lie on it, so the middle stays dark and calm at any light. */
const hash = (x: number, y: number) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16);
/** flat steps with a narrow dithered seam between them */
const step = (v: number, n: number, x: number, y: number) => { const s = v * n, f = Math.floor(s); return (f + (s - f > .5 + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .55 ? 1 : 0)) / n; };

export type Light = { x: number; y: number; power: number; colour: readonly [number, number, number] };

/** what the stone is made of: night slate, fired clay for finished work, or slate that the lamp already warms */
export const STONES = { slate: [17, 16, 47], clay: [122, 57, 41], warm: [52, 30, 44] } as const;
export type Stone = keyof typeof STONES;

export class Slate {
  private w = 0; private h = 0; private px = 3; private told = "";
  /** how bright the stone is by itself, how it leans, and what kind of place this is: 0 outside, 1 face, 2 upper rim, 3 lower rim */
  private tone = new Float32Array(0); private lean = new Float32Array(0); private kind = new Uint8Array(0);
  private image?: ImageData; private ctx: CanvasRenderingContext2D | null;
  constructor(private canvas: HTMLCanvasElement, private seed: number, private stone: Stone = "slate") { this.ctx = canvas.getContext("2d"); }

  /** cuts the stone to a size. A generator, so that a large slab does not hold up the page: run it in slices (work.ts) */
  *size(cssW: number, cssH: number, px: number) {
    const w = Math.max(8, Math.round(cssW / px) + 2), h = Math.max(8, Math.round(cssH / px) + 2); if (!this.ctx || (w === this.w && h === this.h && px === this.px)) return;
    const kind = new Uint8Array(w * h), tone = new Float32Array(w * h), lean = new Float32Array(w * h);
    const s = this.seed * 37.7, chip = (i: number, side: number) => { let deep = 0; for (let n = Math.floor(i / 23) - 1; n < i / 23 + 1; n++) { const k = side * 101 + this.seed * 7, a = hash(n, k), at = n * 23 + a * 20, half = 1.5 + hash(n, k + 1) * 6, d = hash(n, k + 2) < .45 ? 0 : 1 + hash(n, k + 3) * 2.2; deep = Math.max(deep, d * (1.35 - Math.abs(i - at) / half)); } return Math.min(3, Math.max(0, Math.floor(deep))); }, cut = [0, 1, 2, 3].map((k) => 1 + Math.floor(hash(k, this.seed + 50) * 3.6));
    const top = Array.from({ length: w }, (_, x) => chip(x, 1)), low = Array.from({ length: w }, (_, x) => chip(x, 2)), left = Array.from({ length: h }, (_, y) => chip(y, 3)), right = Array.from({ length: h }, (_, y) => chip(y, 4));
    const inside = (x: number, y: number) => x >= left[y] && x < w - right[y] && y >= top[x] && y < h - low[x] && x + y >= cut[0] && w - 1 - x + y >= cut[1] && x + h - 1 - y >= cut[2] && w + h - 2 - x - y >= cut[3];
    const bump = (x: number, y: number) => noise(x / 34 + s, y / 4.5 + s) * .55 + noise(x / 11 + s, y / 2.2) * .3 + hash(x + this.seed, y) * .15;
    for (let y = 0; y < h; y++) { if (y % 4 === 3) yield; for (let x = 0; x < w; x++) {
      const o = y * w + x; if (!inside(x, y)) continue; const up = y === 0 || !inside(x, y - 1), side = x === 0 || !inside(x - 1, y), dn = y === h - 1 || !inside(x, y + 1) || x === w - 1 || !inside(x + 1, y);
      kind[o] = up || side ? 2 : dn ? 3 : 1; const b = bump(x, y); tone[o] = b; lean[o] = (bump(x, y + 1) - b) * 2.2 + (bump(x + 1, y) - b);
      /* a few long cracks, where the stone splits */
      if (kind[o] === 1 && Math.abs(noise(x / 60 + s * 2, y / 7 + s) - .5) < .012) tone[o] = .08;
    } }
    this.w = w; this.h = h; this.px = px; this.told = ""; this.kind = kind; this.tone = tone; this.lean = lean; Object.assign(this.canvas, { width: w, height: h }); Object.assign(this.canvas.style, { width: `${w * px}px`, height: `${h * px}px`, left: `${-px}px`, top: `${-px}px` }); this.image = this.ctx.createImageData(w, h);
  }

  /** light in css pixels, measured from the slab's corner. Draws only when it has moved by a whole pixel of the picture. */
  draw(light: Light) {
    const { w, h, px, image, ctx } = this; if (!image || !ctx) return; const lx = Math.round(light.x / px) + 1, ly = Math.round(light.y / px) + 1, key = `${lx},${ly},${light.power.toFixed(2)},${light.colour}`; if (key === this.told) return; this.told = key;
    const d = image.data, [cr, cg, cb] = light.colour, [br, bg, bb] = STONES[this.stone], reach = 15000;
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
      const k = this.kind[o], i = o * 4; if (!k) { d[i + 3] = 0; continue; }
      const dx = x - lx, dy = (y - ly) * 1.1, r2 = dx * dx + dy * dy, fall = light.power / (1 + r2 / reach), rim = k === 2 ? (Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 1.5 : .5) : dx > 0 ? 1.4 : .6) : k === 3 ? .35 : 1;
      const lit = step(Math.min(1, Math.max(0, fall * (.62 + this.tone[o] * .5 + this.lean[o] * .9) * rim)), 7, x, y), t = step(this.tone[o], 4, x, y), base = k === 2 ? (this.stone === "slate" ? 1.9 : 1.45) : k === 3 ? .5 : .78 + t * .55, cap = k === 1 ? 62 : 190;
      d[i] = br * base + cr * lit * cap; d[i + 1] = bg * base + cg * lit * cap; d[i + 2] = bb * base + cb * lit * cap * .8; d[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }
}
