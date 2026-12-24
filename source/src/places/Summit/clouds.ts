/* The sea of cloud as a height field, made in the browser: big heaps, smaller heaps on them, small ones on those. No file.
   One value for each point of a tile that repeats: height, which way it faces, how open it lies. */
/** metres below the robot's feet between which the cloud lies */
export const DECK = { top: -24, low: -70 };
/** metres of one tile, and its points */
export const PUFF = { tile: 700, size: 384 };
let made: Promise<Uint8Array> | null = null;
/** made once, in slices of a few milliseconds, so that the page never waits for it */
export const sea = () => (made ??= puffs());
async function puffs(): Promise<Uint8Array> {
  let since = performance.now(); const breathe = async () => { if (performance.now() - since > 6) { await new Promise((r) => setTimeout(r)); since = performance.now(); } };
  const S = PUFF.size, m = PUFF.tile / S, tall = DECK.top - DECK.low, h = new Float32Array(S * S); let seed = 20261; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, wrap = (v: number) => ((v % S) + S) % S;
  /** a round heap that sits on what is there already */
  const heap = (x: number, y: number, r: number, lift: number, flat: number) => { const base = h[wrap(Math.floor(y)) * S + wrap(Math.floor(x))] + lift, R = Math.ceil(r); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const q = 1 - (i * i + j * j) / (r * r); if (q <= 0) continue; const o = wrap(Math.floor(y + j)) * S + wrap(Math.floor(x + i)), z = base + Math.sqrt(q) * r * m * flat; if (z > h[o]) h[o] = z; } };
  for (let i = 0; i < 54; i++) { const r = 20 + rnd() * 26; heap(rnd() * S, rnd() * S, r, -r * m * .50, .62); await breathe(); } for (let i = 0; i < 430; i++) { const r = 8 + rnd() * 9; heap(rnd() * S, rnd() * S, r, -r * m * .42, .80); if (i % 8 === 0) await breathe(); } for (let i = 0; i < 2300; i++) { const r = 3.2 + rnd() * 3.8; heap(rnd() * S, rnd() * S, r, -r * m * .34, .84); if (i % 40 === 0) await breathe(); }
  let lo = 1e9, hi = -1e9; for (const v of h) { if (v < lo) lo = v; if (v > hi) hi = v; } const k = tall / (hi - lo); for (let i = 0; i < h.length; i++) h[i] = (h[i] - lo) * k;
  /* a soft copy: what lies below it is a crease */
  let soft = h; for (let n = 0; n < 2; n++) { const R = 6, a = new Float32Array(S * S), b = new Float32Array(S * S); for (let y = 0; y < S; y++) { let s = 0; for (let x = -R; x <= R; x++) s += soft[y * S + wrap(x)]; for (let x = 0; x < S; x++) { a[y * S + x] = s / (2 * R + 1); s += soft[y * S + wrap(x + R + 1)] - soft[y * S + wrap(x - R)]; } } for (let x = 0; x < S; x++) { let s = 0; for (let y = -R; y <= R; y++) s += a[wrap(y) * S + x]; for (let y = 0; y < S; y++) { b[y * S + x] = s / (2 * R + 1); s += a[wrap(y + R + 1) * S + x] - a[wrap(y - R) * S + x]; } } soft = b; await breathe(); }
  const out = new Uint8Array(S * S * 4), at = (x: number, y: number) => h[wrap(y) * S + wrap(x)];
  for (let y = 0; y < S; y++) { await breathe(); for (let x = 0; x < S; x++) { const o = (y * S + x) * 4, z = h[y * S + x], gx = (at(x - 1, y) - at(x + 1, y)) / (2 * m), gy = (at(x, y - 1) - at(x, y + 1)) / (2 * m), l = Math.hypot(gx, gy, 1); out[o] = (z / tall) * 255; out[o + 1] = (gx / l) * 127 + 128; out[o + 2] = (gy / l) * 127 + 128; out[o + 3] = Math.min(255, Math.max(0, 128 + (z - soft[y * S + x]) * 13)); } }
  return out;
}
