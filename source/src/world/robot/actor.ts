import type { World } from "../engine";
import type { RobotArt } from "../types";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export type Mood = "calm" | "busy" | "glad";

/** The robot as a figure that a place can put anywhere: x is the middle of his body, y the row he stands on. Use it inside cast(). */
export class Robot {
  pose = "a"; x = 0; y = 0; /** distance */ D = 16; /** looks to the left */ flip = false; mood: Mood = "calm"; /** rows he is above the ground */ lift = 0;
  /** where he looks: -1, 0 or 1 to each side */ gaze = [0, 0]; /** breathes and blinks. Off while he walks */ idle = true;
  private breath = 0; private blink = 0; private next = 30;
  constructor(private art: RobotArt) {}
  /** twelve times a second */
  tick(t: number) { this.breath = this.idle && Math.sin((t / 12) * 1.9) > .1 ? 1 : 0; if (t >= this.next) { this.blink = t + 2; this.next = t + 26 + Math.floor(Math.random() * 40); } }
  /** left upper corner of his picture */
  corner() { const [, , w, h] = this.art.rects[this.pose], mid = this.middle(); return { x: Math.round(this.x) - (this.flip ? w - mid : mid), y: Math.round(this.y - this.lift) - h }; }
  /** all steps of the hop share one body, so his middle is measured from the face */
  private middle() { const f = this.art.face[this.pose], [, , w] = this.art.rects[this.pose]; return f ? Math.round((f[0] + f[2]) / 2 - 6 * this.art.size) : Math.round(w / 2); }
  /** left upper corner of the lantern when it hangs in his fist */
  fist() { const h = this.art.hand?.[this.pose], c = this.corner(), L = this.art.lamp, [, , w] = this.art.rects[this.pose]; if (!h) return null; const x = this.flip ? w - 1 - h[0] : h[0]; return { x: c.x + x - Math.floor(L.w / 2), y: c.y + h[1] - Math.round((4 * L.h) / 56) + (this.pose === "a" ? this.breath : 0) }; }
  /** turns his eyes to a point of the picture */
  watch(x: number, y: number) { const c = this.corner(); this.gaze = [clamp(Math.round((x - c.x - 30 * this.art.size) / (50 * this.art.size)), -1, 1), clamp(Math.round((y - c.y - 50 * this.art.size) / (50 * this.art.size)), -1, 1)]; }
  key(t: number) { const c = this.corner(); return [this.pose, c.x, c.y, this.flip, this.breath, t < this.blink, this.mood, this.gaze].join(); }
  draw(w: World) {
    const { x, y } = this.corner(), A = this.art, r = A.rects[this.pose], legs = this.pose === "a" ? Math.round(r[3] * .665) : this.pose === "b" ? Math.round(r[3] * .667) : 0;
    const p = A.pick, l = A.letter?.[this.pose]; if (p && l && legs) { const [, , kw] = A.rects.k, kx = l[0] + p[0]; w.sprite("k", x + (this.flip ? r[2] - kx - kw : kx), y + l[1] + p[1] + this.breath, this.D + .3, { flip: this.flip }); }
    w.sprite(this.pose, x, y, this.D, { cut: legs, drop: this.breath, flip: this.flip }); const f = A.face[this.pose]; if (f) this.face(w, x + (this.flip ? r[2] - 1 - f[2] : f[0]), y + f[1] + (legs ? this.breath : 0), f[2] - f[0] + 1, f[3] - f[1] + 1, w.tick < this.blink && this.mood !== "glad");
  }
  /** two plus signs and a smile, drawn by hand for his size: enlarged or reduced ones would not sit on the grid */
  private face(w: World, x0: number, y0: number, W: number, H: number, shut: boolean) {
    const big = W > 20, cx = x0 + Math.floor(W / 2), cy = y0 + Math.floor(H / 2), gx = this.pose === "b" ? 0 : this.gaze[0], gy = this.pose === "b" ? 1 : this.gaze[1], dot = (i: number, j: number) => w.dot(cx + i + gx, cy + j + gy), glad = this.mood === "glad";
    if (W < 9) { dot(-2, 0); dot(1, 0); return; }
    if (big) { for (const s of [-8, 8]) for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) if (shut ? j === 0 : glad ? j === Math.abs(i + .5) - 2.5 || j === Math.abs(i + .5) - 1.5 : i === -1 || i === 0 || j === -1 || j === 0) dot(s + i, j - 3); for (let i = -5; i < 5; i++) { dot(i, 7); if (glad && Math.abs(i + .5) < 4) dot(i, 8); } for (const i of [-6, 5]) { dot(i, 6); dot(i, 5); } dot(-7, 5); dot(6, 5); return; }
    const e = W > 14 ? 5 : 3; for (const s of [-e, e - 1]) { if (shut) { dot(s - 1, -1); dot(s, -1); dot(s + 1, -1); } else if (glad) { dot(s - 1, -1); dot(s, -2); dot(s + 1, -1); } else { dot(s, -1); dot(s - 1, -1); dot(s + 1, -1); dot(s, -2); dot(s, 0); } }
    for (let i = -2; i < 2; i++) { dot(i, 3); if (glad) dot(i, 2); } dot(-3, 2); dot(2, 2);
  }
}
