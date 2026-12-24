/** The stones as triangles with colour, material and contact shade, one corner after the other, ready for the chip */
export type Mesh = { lo: number[]; hi: number[]; corners: number; data: Uint8Array; caps: number[][]; gems: number[][]; spots: number[][]; /** second places of things that move with the shape of the window */ lean: number[][] };
/** 16 bytes for each corner: place 3 x 16 bit, shade, material and part, colour and object number, normal, 1 when it is smooth */
export const STRIDE = 16;

export async function mesh(src: string): Promise<Mesh> {
  const r = await fetch(src); if (!r.ok) throw new Error(`${r.status} ${src.slice(0, 80)}`); let b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 2);
  if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const u = new Uint8Array(b), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))) as { v: number; t: number; s: number; p: number; lo: number[]; hi: number[]; caps?: number[][]; gems?: number[][]; spots?: number[][]; lean?: number[][] };
  let at = 4 + n; const take = (k: number) => u.subarray(at, (at += k)), { v, t, s, p } = head;
  const V = new Uint16Array(v * 3); for (let k = 0; k < 3; k++) { const lo = take(v), hi = take(v); let q = 0; for (let i = 0; i < v; i++) { const z = lo[i] | (hi[i] << 8); q = (q + ((z >> 1) ^ -(z & 1))) & 65535; V[i * 3 + k] = q; } }
  const a = take(t * 3), c = take(t * 3), d = take(t * 3), I = new Uint32Array(t * 3); let q = 0; for (let i = 0; i < t * 3; i++) { const z = a[i] | (c[i] << 8) | (d[i] << 16); q += (z >>> 1) ^ -(z & 1); I[i] = q; }
  const colour = take(t), kind = take(t), id = take(t), ao = take(t), ao2 = take(t), nx = take(s * 3), ny = take(s * 3), pal = take(p * 3), out = new Uint8Array(t * 3 * STRIDE), w = new Uint16Array(out.buffer);
  for (let i = 0; i < t; i++) for (let k = 0; k < 3; k++) { const j = i * 3 + k, o = j * STRIDE, e = I[j] * 3; w[o >> 1] = V[e]; w[(o >> 1) + 1] = V[e + 1]; w[(o >> 1) + 2] = V[e + 2]; out[o + 6] = k === 2 ? ao2[i] : k ? ao[i] >> 4 : ao[i] & 15; out[o + 7] = kind[i]; const f = colour[i] * 3; out[o + 8] = pal[f]; out[o + 9] = pal[f + 1]; out[o + 10] = pal[f + 2]; out[o + 11] = id[i]; if (i < s) { out[o + 12] = nx[j]; out[o + 13] = ny[j]; out[o + 14] = 1; } }
  return { lo: head.lo, hi: head.hi, corners: t * 3, data: out, caps: head.caps ?? [], gems: head.gems ?? [], spots: head.spots ?? [], lean: head.lean ?? [] };
}
