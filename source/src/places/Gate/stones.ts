/* The stones of the pass, as numbers (world.json), turned into what a graphics chip reads. */
import W from "./world.json";
export const INFO = W as unknown as { hulls: [number, number][]; corners: number; stones: number; nets: { v: number; t: number; rule: [number, number, number] | null }[]; gems: number[][]; cairns: number[][]; lamps: number[][]; mark: number[][]; rad: number; thick: number; base: number; far: [number, number]; data: string };
/** one stone: 14 numbers of 4 bytes: place 3, half size 3, turn 4, colour, kind, sky it sees 2 */
export const STONE = 56;
/** one corner of a net: place 3 numbers, facing, colour, shade and number of the net */
export const NET = 24;
export type Run = { first: number; count: number; from: number; stones: number; ys: Float32Array };

export function unpack() {
  const raw = Uint8Array.from(atob(INFO.data), (c) => c.charCodeAt(0)); let at = 0; const bytes = (n: number) => raw.subarray(at, (at += n)), signed = (n: number) => new Int8Array(bytes(n).slice().buffer), short = (n: number) => new Int16Array(bytes(n * 2).slice().buffer), word = (n: number) => new Uint16Array(bytes(n * 2).slice().buffer);
  /* the few shapes: every facet with its own facing, so that nothing is smooth */
  const points = INFO.hulls.reduce((s, h) => s + h[0], 0), faces = INFO.hulls.reduce((s, h) => s + h[1], 0), P = signed(points * 3), sides = bytes(faces), idx = bytes(INFO.corners), shape: number[] = [], runs: { first: number; count: number }[] = []; let p0 = 0, f0 = 0, i0 = 0;
  for (const [nv, nf] of INFO.hulls) {
    const first = shape.length / 7; const p = (i: number) => [P[(p0 + i) * 3] / 127, P[(p0 + i) * 3 + 1] / 127, P[(p0 + i) * 3 + 2] / 127];
    for (let f = 0; f < nf; f++) { const n = sides[f0 + f], c = Array.from({ length: n }, (_, k) => p(idx[i0 + k])); i0 += n; let x = 0, y = 0, z = 0; for (let k = 0; k < n; k++) { const a = c[k], b = c[(k + 1) % n]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); } const l = Math.hypot(x, y, z) || 1; for (let k = 1; k < n - 1; k++) for (const q of [c[0], c[k], c[k + 1]]) shape.push(q[0], q[1], q[2], x / l, y / l, z / l, f); }
    runs.push({ first, count: shape.length / 7 - first }); p0 += nv; f0 += nf;
  }
  const n = INFO.stones, pos = short(n * 3), size = bytes(n * 3), quat = signed(n * 4), col = bytes(n * 3), hull = bytes(n), mat = bytes(n), snow = bytes(n), tag = bytes(n), sky = bytes(n * 3), stones = new ArrayBuffer(n * STONE), F = new Float32Array(stones), U = new Uint8Array(stones);
  for (let i = 0; i < n; i++) {
    const o = i * 14, b = i * STONE; for (let k = 0; k < 3; k++) { F[o + k] = pos[i * 3 + k] / 400; F[o + 3 + k] = .02 * Math.exp((size[i * 3 + k] / 255) * Math.log(350)); U[b + 40 + k] = col[i * 3 + k]; }
    const l = Math.hypot(quat[i * 4], quat[i * 4 + 1], quat[i * 4 + 2], quat[i * 4 + 3]) || 1; for (let k = 0; k < 4; k++) F[o + 6 + k] = quat[i * 4 + k] / l;
    U[b + 43] = 2 + ((i * 37) % 240); U[b + 44] = mat[i] & 15; U[b + 45] = snow[i]; U[b + 46] = tag[i]; U[b + 47] = (i * 101) & 255; for (let k = 0; k < 6; k++) U[b + 48 + k + (k > 2 ? 1 : 0)] = (k % 2 ? sky[i * 3 + (k >> 1)] & 15 : sky[i * 3 + (k >> 1)] >> 4) * 17;
  }
  /* stones of one shape lie in a row, near to far: what is behind the eye is left out with one search */
  const still: Run[] = [], rolling: Run[] = []; for (let i = 0; i < n; ) { let j = i; while (j < n && hull[j] === hull[i] && mat[j] >> 4 === mat[i] >> 4) j++; (mat[i] >> 4 ? rolling : still).push({ ...runs[hull[i]], from: i, stones: j - i, ys: Float32Array.from({ length: j - i }, (_, k) => F[(i + k) * 14 + 1]) }); i = j; }
  /* the nets: ground, walls, the face of the gate, and last the wheel of stone */
  const tone = [[.153, .147, .195], [.594, .675, .855], [.208, .172, .138]].map((c) => c), total = INFO.nets.reduce((s, k) => s + k.t, 0), nets = new ArrayBuffer(total * 3 * NET), NF = new Float32Array(nets), NU = new Uint8Array(nets), NS = new Int8Array(nets), part: { first: number; count: number; row?: number[]; ys?: number[] }[] = []; let o = 0;
  INFO.nets.forEach((k, id) => {
    const v = short(k.v * 3), ao = bytes(k.v), tri: number[] = [], starts: number[] = [], ys: number[] = [];
    if (k.rule) { const [rows, cols, flip] = k.rule, keep = bytes(Math.ceil(((rows - 1) * (cols - 1) * 2) / 8)); let q = 0; for (let j = 0; j < rows - 1; j++) { starts.push(tri.length / 3); ys.push(v[j * cols * 3 + 1] / 400); for (let i = 0; i < cols - 1; i++) { const a = j * cols + i, s = [a, a + 1, a + cols + 1, a + cols]; for (const t of (i + j) % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) { if (keep[q >> 3] & (1 << (q & 7))) { const c = t.map((m) => s[m]); if (flip) c.reverse(); tri.push(...c); } q++; } } } }
    else tri.push(...word(k.t * 3));
    const paint = bytes(k.t), first = o; for (let t = 0; t < k.t; t++) {
      const c = [0, 1, 2].map((m) => tri[t * 3 + m]), q = c.map((m) => [v[m * 3] / 400, v[m * 3 + 1] / 400, v[m * 3 + 2] / 400]), e = [0, 1, 2].map((m) => q[1][m] - q[0][m]), g = [0, 1, 2].map((m) => q[2][m] - q[0][m]), N = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = Math.hypot(...N) || 1, m = paint[t] >> 6, br = (paint[t] & 63) / 45, base = k.rule ? tone[m] : [.267, .246, .278];
      for (let w = 0; w < 3; w++, o++) { const f = o * 6, b = o * NET; NF.set(q[w], f); for (let d = 0; d < 3; d++) { NS[b + 12 + d] = Math.round((N[d] / l) * 127); NU[b + 16 + d] = Math.min(255, Math.round(Math.pow(base[d] * br, 1 / 2.2) * 255)); } NU[b + 19] = 1; NU[b + 20] = m; NU[b + 21] = ao[c[w]]; NU[b + 22] = id; }
    }
    part.push({ first, count: o - first, row: starts.map((s) => first + s * 3), ys });
  });
  return { shape: new Float32Array(shape), stones, nets, still, rolling, part };
}
