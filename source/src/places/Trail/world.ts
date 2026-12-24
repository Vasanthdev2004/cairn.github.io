import { QUIET } from "../../world/shader";
import { World, clamp, mix, parts as partsOf, pixels, type Box, type Piece } from "../../world/engine";
import { HOURS, dimmed, hourAt } from "../../world/hours";
import { Robot } from "../../world/robot/actor";
import { robot5 } from "../../world/robot/robot5";
import type { Place } from "../../world/types";
import { LONG, REST, SCORE, SEATED, START, beatAt, done, stopAt, when } from "./timeline";
import meta from "./meta.json";
import a from "./a.webp"; import b from "./b.webp"; import c from "./c.webp"; import far from "./far.webp"; import pa from "./pieces-a.webp"; import pb from "./pieces-b.webp"; import pc from "./pieces-c.webp";

/* The walk. Everything he does follows from one number, q (timeline.ts): where he stands, his pose, which stones lie, what shines.
   The scroll sets q, or a picked stop lets it run by itself. Only dust, drops, the swing of the lantern and the flicker belong to the clock. */
const C = meta.camera, B = meta.boxes, FAR = 24, GEMS = meta.gems.length;
const LEVEL = 225;                 /* the row the sky is hung up on */
const ridge = (x: number, down = 0) => [x, meta.ridge[Math.floor(x / 4)] + 1 + down] as const;
/* lights on the far mountains. The first seven are the way up the mountain of the first screen and always burn. The others answer at the end, one after the other */
const LIGHTS = [ridge(48, -2), [54, 98], [47, 106], [55, 114], [49, 122], [57, 131], [51, 141],
  ridge(289, -2), [283, 98], [291, 107], [284, 116], [292, 126], [286, 137], ridge(331, -1), [326, 116], ridge(360), ridge(396), ridge(436), ridge(476, -1), ridge(520), ridge(262), ridge(568), ridge(620), ridge(668)] as const;

export const TRAIL: Place = {
  size: meta.size as [number, number], camera: { kind: "side", ...C }, maps: [a, b, c], robot: robot5, hour: HOURS.moon, key: [.22, -.50, .78], air: [17.5, 26],
  /* from near to far. The first slides faster than the path, the last slower */
  layers: [{ rect: B.front, speed: 1.4, y: 0, repeat: true, away: -3, floor: true }, { rect: B.main, speed: 1, y: 0, ends: true }, { rect: B.back, speed: .5, y: 44, repeat: true, away: 13, x: 330, mist: 110 }],
  far: { src: far, kind: "data", size: meta.far as [number, number], y: -51, speed: .14, repeat: true, ranges: [[1.0, 1.1, .50], [.85, 1.75, .14], [.55, .8, .10]] },
  gems: meta.gems, glows: meta.caps.map(([x, y, D, s]) => [x, y, D, s]), sky: { row: 170, rise: 215, floor: 150, speed: .03 }, clouds: { banks: 3, row: 174, gap: 17, from: 90, speed: .8 },
  disc: { x: 87, y: 0, r: 23, colour: [.62, .74, 1.0], halo: .46, kind: "moon" }, river: { x: -90, y: -40, dx: .80, dy: .60, width: 70 }, snow: .30, sink: 26, bias: .09, haze: .8, grain: .55,
  uniforms: ["uRead", "uFarL", "uFoot", "uLow"],
  glsl: {
    top: `uniform vec4 uRead; uniform vec3 uFarL[${FAR}]; uniform float uFoot,uLow; /* the row where the path is, and how far it still lies below that while the place comes */`,
    /* water, with the lantern broken into short golden bars on it */
    over: `vec2 l_=a-uLantern.xy; l_.x-=floor(uLantern.z*l_.y/18.+.5); bool lamp_=l_.x>=0.&&l_.x<${f1(robot5.lamp.w)}&&l_.y>=0.&&l_.y<${f1(robot5.lamp.h)}&&texelFetch(tL,ivec2(l_),0).a>.3;
    if(m==4&&!lamp_){ float fall=1.-smoothstep(.35,.6,turn(texelFetch(tB,ivec2(t_),0).rg*2.-1.).z), t=uTick; vec2 w=vec2(g.x+uOff.x,a.y); float th=h1(vec2(floor(w.x/2.),3.)), run=vn(vec2(w.x*.55+th,(w.y-t*(1.6+th*.9))*.11)), rip=vn(vec2(w.x*.16+sin(t*.09)*.5,w.y*.75+t*.16))+.35*vn(vec2(w.x*.4-t*.12,w.y*1.4));
      vec3 lo=mix(UP*1.6+AIR*.25,AIR*.9,.35), hi=UP*3.2+KEY*1.6+vec3(.02,.05,.07); float k=mix(steps(smoothstep(.72,1.12,rip),3.,d,.35),steps(smoothstep(.40,.92,run),4.,d,.35),fall); col=mix(lo,hi,k);
      float n=exp(-pow((w.x-lp.x)/30.,2.))*smoothstep(-70.,10.,a.y-lp.y)*uLamp.w; col+=vec3(.50,.27,.10)*steps(n*(.25+.75*k)*mix(1.,.55,fall),5.,d,.4)*.62; float gl=step(.98-.42*n,rip)*n*(1.-fall); col+=gl*vec3(1.,.66,.28)*.85;
      float foam=fall*smoothstep(.55,.95,run)*.5; col+=foam*vec3(.10,.17,.30); }
    /* the large crystals wake up one after the other while he reads */
    if(m==3&&uRead.z>0.){ float w=clamp((uRead.x-t_.x)/26.+1.,0.,1.)*smoothstep(uRead.y,uRead.y-14.,abs(t_.x-${Math.round(meta.gems[0][0])}.)); vec3 al=pow(texelFetch(tA,ivec2(t_),0).rgb,vec3(2.2)); float edge=exp(-pow((t_.x-uRead.x)/9.,2.)); col+=al*steps(w*uRead.z*(.75+1.5*edge),5.,d,.5); }
    if(C.r+C.g==0.){ vec2 e=vec2(mod(g.x+uFarOff.x,${f1(meta.far[0])}),g.y+uFarOff.y); vec3 add=vec3(0.); for(int i=0;i<${FAR};i++){ vec3 L=uFarL[i]; if(L.z<=0.) continue; vec2 q=e-L.xy; if(abs(q.x)>18.||abs(q.y)>18.) continue; float r=length(q-.5); add+=L.z*vec3(1.,.42,.12)*.50/(1.+r*r*.20)*smoothstep(17.,5.,r); if(q.x>=0.&&q.x<2.&&q.y>=0.&&q.y<2.) add+=vec3(.95,.70,.36)*L.z; } float k=max(add.r,add.g); for(int i=0;i<${QUIET};i++){ vec4 q=uQuiet[i]; if(q.z>q.x) k*=smoothstep(1.,16.,length(max(max(q.xy-g,g-q.zw),0.))); } if(k>.004) col+=normalize(add+1e-5)*steps(k,12.,d,.8)*length(add)/max(add.r,max(add.g,1e-5)); }
    /* what lies nearest is a dark shape: it gives depth and never outshines him. Below the path the rock sinks into the dark, most of all round words */
    if(C.r+C.g>0.){ if(hit==0) col*=.46; float dark=steps(smoothstep(uFoot,uFoot+64.,g.y-uLow),7.,d,.7)*.5, near_=smoothstep(50.,0.,uLow);
      for(int i=0;i<${QUIET};i++){ vec4 q=uQuiet[i]; if(q.z<=q.x||q.y<uFoot-12.) continue; vec2 e=max(max(q.xy-g,g-q.zw),0.); dark=max(dark,steps(smoothstep(20.,2.,length(e)),6.,d,.8)*.80*near_); }
      vec3 low=col*(1.-dark); float lum=dot(low,vec3(.2126,.7152,.0722)), cap_=exp(mix(1.,-2.9,smoothstep(.10,.80,dark))); low*=mix(vec3(1.),vec3(.84,.88,1.22),dark); col=lum>cap_?low*cap_/lum:low; }
    /* words above the path: whatever shines behind them is held back, softly */
    { float near_=99.; for(int i=0;i<${QUIET};i++){ vec4 q=uQuiet[i]; if(q.z<=q.x||q.y>uFoot-12.) continue; near_=min(near_,length(max(max(q.xy-g,g-q.zw),0.))); } if(near_<24.){ float lum=dot(col,vec3(.2126,.7152,.0722)), cap_=exp(mix(.3,-2.78,steps(smoothstep(24.,1.,near_)*smoothstep(50.,0.,uLow),10.,d,.9))); if(lum>cap_) col*=cap_/lum; } }`,
  },
};
function f1(n: number) { return `${n}.`; }

type Bit = { x: number; y: number; vx: number; vy: number; g: number; life: number; c: readonly [number, number, number]; far?: boolean };
type Face = "calm" | "busy" | "glad" | "oh" | "hm";
type Act = { x: number; ground: number; D: number; pose: string; lift: number; flip: boolean; seat: boolean; fly: boolean; face: Face; lamp: "hand" | "ground"; carry: number };
const STONE = new Map(meta.stones.map(([i, x, y, D]) => [i, { x, y: y + 3, D }]));
const SEAT = { x: 529, y: STONE.get(5)!.y - 26 };                                    /* the middle of the heap he sits on, and its upper edge */
const stone = (i: number) => (i === SEATED ? { x: SEAT.x + 2, y: SEAT.y + 21, D: 16.35 } : STONE.get(i)!);
const P = meta.pieces as Record<string, { x: number; y: number; w: number; h: number; ax: number; ay: number }>;
const ease = (t: number) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };
/** how far the camera looks past him to what he has come for: at each stop, as [q, pixels] */
const PAN: [number, number][] = [[0, 10], [when("sit"), 12], [when("rise"), 12], [when("read"), 26], [when("to11"), 20], [when("edit"), 30], [when("edited", 1), 30], [when("to19"), 14], [when("try"), 34], [when("fixed", 1), 34], [when("to24"), 34], [when("cap"), 42], [LONG, 42]];
const pan = (q: number) => { for (let i = 1; i < PAN.length; i++) if (q <= PAN[i][0]) { const [p, v] = PAN[i - 1], [r, w] = PAN[i]; return mix(v, w, ease((q - p) / Math.max(1, r - p))); } return PAN[PAN.length - 1][1]; };
const DUST = [[142, 122, 108], [118, 102, 98], [96, 88, 100]] as const, WET = [[150, 184, 236], [196, 216, 248], [112, 150, 214]] as const, SPARK = [[255, 224, 150], [255, 180, 84], [255, 138, 52]] as const;

/** what the graphics chip has to learn for it (see world/warm.ts) */
export const parts = partsOf(TRAIL);
export class TrailWorld extends World {
  robot = new Robot(robot5); stop = 0;
  /** where the walk is now, and how fast it goes, in the pixels of timeline.ts */ q = 0; private v = 0; private slow = 0;
  /** where it wants to be. true: the scroll says so, and he follows softly. false: a stop was picked, and he walks there by himself */ private aim = 0; private led = false; private rested = 9; private told = 0;
  /** 0 to 1: the ground comes up from below the window, and the sky grows over the one of the first screen */ private there = 1; private came = 1; /** and when it goes, the night closes round his lantern */ private leave = 0; private left = 0;
  /** the path is pulled sideways: the column in the middle */ private hand: number | null = null; private mid = { x: 0, y: 0 }; private cam = { x: 0, y: 0, vx: 0, vy: 0 };
  private bits: Bit[] = []; private parts!: Record<string, Piece>; private act!: Act; private foot = 300; /** a still picture is being made: words may stand anywhere below the path */ private print = false; private far = new Float32Array(FAR * 3); private gems = new Float32Array(GEMS * 4); private seed = 7;
  constructor(canvas: HTMLCanvasElement, still: boolean, stop: number, p: number | null) {
    super(canvas, TRAIL, still); this.rigid = true; this.stop = stop; this.led = p !== null && !still; this.q = this.aim = this.led ? p! * LONG : REST[stop]; this.disc = { x: 74, y: LEVEL - 74 }; this.place(); this.arrive(); this.robot.tick(0);
  }
  protected async load() { const maps = (await Promise.all([pa, pb, pc].map(pixels))) as Piece["maps"]; this.parts = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, { maps, x: p.x, y: p.y, w: p.w, h: p.h }])); }
  async start() {
    await super.start();
    /* the heap comes from a drawing in shadow. Here the moon shines on it */
    const A = this.art.colour, lift = ([x, y, w, h]: number[], from: number) => { for (let j = Math.round(h * from); j < h; j++) for (let i = 0; i < w; i++) { const o = ((y + j) * A.width + x + i) * 4, [r, g, u] = A.data.slice(o, o + 3); if (Math.max(r, g, u) - Math.min(r, g, u) > 46 && from) continue; for (let n = 0; n < 3; n++) A.data[o + n] = Math.min(255, A.data[o + n] * [1.55, 1.55, 1.75][n] + 6); } };
    lift(robot5.rects.p, 0); this.redraw();
  }

  // ---------------------------------------------------------------- what the page says
  /** a stop was picked. If the scroll already stands there, it stays in charge */
  go(stop: number) {
    this.stop = stop; if (this.hand !== null) return; if (this.led && stopAt(this.told) === stop) return;
    this.led = false; this.aim = REST[stop]; if (this.still || !this.ready) this.jump(this.aim); this.wake();
  }
  /** the page was scrolled to p, 0 to 1. He follows softly, forwards and backwards, and never stays in the air */
  follow(p: number) { if (this.still) return; const q = clamp(p, 0, 1) * LONG; if (this.led && q === this.told * LONG) return; this.told = clamp(p, 0, 1); this.led = true; this.aim = q; this.rested = 0; if (!this.ready) this.jump(q); this.wake(); }
  /** the place comes, 0 to 1, and goes, 0 to 1 */
  arrives(t: number, leave = 0) { if (this.still) return; this.there = t; this.leave = leave; if (!this.ready) { this.came = t; this.left = leave; this.rise_(); } if (this.came !== t || this.left !== leave) this.wake(); }
  private low_ = 0;
  /** how far everything still lies below its place */
  private rise_() { const t = ease(this.came), H = this.grid.h - this.mid.y + 150; this.low_ = Math.round(H * (1 - t)); this.low = [Math.round(H * .5 * (1 - t)), 0, Math.round(H * .4 * (1 - t))]; this.veil = ease(this.came / .8); }
  private jump(q: number) { this.q = q; this.v = this.slow = 0; this.place(); this.arrive(); this.redraw(); this.onStill?.(); }
  /** the path is pulled: `x` is the column that should lie in the middle. null: let go */
  drag(x: number | null) { this.hand = x === null ? null : clamp(x, stone(0).x - 40, stone(25).x + 60); if (this.hand !== null) { this.led = false; this.aim = this.beside(this.hand); } else this.aim = REST[this.stop]; this.wake(); }
  get middle() { return this.cam.x; } column(cssX: number) { return this.off.x + cssX / this.scale; }
  /** the stop that lies nearest to a column */
  nearest(x: number) { let n = 0; for (let i = 1; i < 6; i++) if (Math.abs(stone(i * 5).x - x) < Math.abs(stone(n * 5).x - x)) n = i; return n; }
  /** the moment of the walk at which he comes by a column */
  private beside(x: number) { let best = 0, d = 1e9; SCORE.forEach((k, i) => { if (!k.hop || k.hop[1] < k.hop[0]) return; const e = Math.abs(stone(k.hop[1]).x - x); if (e < d) { d = e; best = START[i] + k.px; } }); return best; }
  /** where he is, as a scroll position */
  get at_() { return this.q / LONG; }

  // ---------------------------------------------------------------- the window
  framing(w: number, h: number, zone: Box) {
    /* the same grid as the first screen: a robot 90 pixels tall in a wide country. Only a very low window takes a finer one */
    const dpr = window.devicePixelRatio || 1; let s = w >= 2200 ? 5 : w >= 1680 ? 4 : w >= 700 ? 3 : 2; while (s > 1 && zone.h / s < 104) s -= 1 / dpr;
    this.mid = { x: Math.round((zone.x + zone.w * .44) / s), y: Math.round((zone.y + zone.h) / s) - 10 }; this.anchor = this.mid.x;
    /* never further down than the maps reach */ this.foot = this.mid.y + 24; const H = Math.ceil(h / s); TRAIL.layers![0].y = Math.min(0, H - 57 - this.mid.y - 7);
    return { scale: s, off: { x: Math.round(this.cam.x) - this.mid.x, y: Math.round(LEVEL) - this.mid.y } };
  }
  frame(w: number, h: number, zone: Box, keep: Box[], quiet: Box[]) { super.frame(w, h, zone, keep, quiet); this.rise_(); this.look_(0); }
  /** the camera goes with him, a little ahead, and looks past him at the stops */
  private look_(dt: number) {
    const K = this.cam, p = this.act, x = this.hand ?? this.path() + /* in a small window he himself stays whole */ Math.min(pan(this.q), Math.max(0, this.mid.x - 31)) + clamp(this.slow * .035, -20, 20), y = this.level_();
    if (!dt || this.still) { K.x = x; K.y = y; K.vx = K.vy = 0; } else {
      const k = this.hand !== null ? 700 : 150, c = 2 * Math.sqrt(k); for (let i = 0; i < 2; i++) { const e = dt / 2; K.vx += ((x - K.x) * k - K.vx * c) * e; K.x += K.vx * e; K.vy += ((y - K.y) * 70 - K.vy * 16.7) * e; K.y += K.vy * e; }
      if (Math.abs(x - K.x) > 70) K.x = x - Math.sign(x - K.x) * 70; if (Math.abs(y - K.y) > 34) K.y = y - Math.sign(y - K.y) * 34; if (Math.abs(x - K.x) < .3 && Math.abs(K.vx) < 2) { K.x = x; K.vx = 0; } if (Math.abs(y - K.y) < .3 && Math.abs(K.vy) < 2) { K.y = y; K.vy = 0; }
    }
    void p; this.view(Math.round(K.x) - this.mid.x, Math.round(K.y) - this.mid.y - this.low_); return K.vx !== 0 || K.vy !== 0;
  }
  /** the column and the row of the path under the camera. It glides: hops, the step back and the seat do not shake it */
  private path() { const { beat, u } = beatAt(this.q); if (beat.hop) return mix(stone(beat.hop[0]).x, stone(beat.hop[1]).x, ease(u * .5 + .25) * 2 - .5 > 1 ? 1 : u); return this.act.x; }
  private level_() { const { i, beat, u } = beatAt(this.q), y = (n: number) => stone(n === SEATED ? 5 : n).y; if (beat.hop) return mix(y(beat.hop[0]), y(beat.hop[1]), ease(u)); let k = i; while (k > 0 && !SCORE[k].hop) k--; return y(SCORE[k].hop?.[1] ?? 0); }

  // ---------------------------------------------------------------- the score: everything that follows from q
  private place() {
    const q = this.q, { i, beat, u } = beatAt(q), run = Math.abs(this.slow) > 95, back = this.slow < -40; let k = i; while (k > 0 && !SCORE[k].hop) k--; const here = SCORE[k].hop?.[1] ?? 0;
    const s = stone(here), r: Act = { x: s.x, ground: s.y, D: s.D, pose: "a", lift: 0, flip: false, seat: here === SEATED, fly: false, face: "calm", lamp: "hand", carry: -1 };
    if (beat.hop) {
      const [from, to] = beat.hop, A = stone(from), Z = stone(to), wide = Math.abs(Z.x - A.x), up = A.y - Z.y, h = clamp((u - .10) / .80, 0, 1), step = beat.name === "back"; r.seat = false;
      if (h <= 0 || h >= 1) { const e = h ? Z : A; Object.assign(r, { x: e.x, ground: e.y, D: e.D, seat: (h ? to : from) === SEATED, pose: run ? (h ? (back ? "c0" : "c4") : back ? "c4" : "c0") : "a", flip: back && run && !step }); }
      else { const t = back ? 1 - h : h; Object.assign(r, { fly: true, x: mix(A.x, Z.x, h), ground: mix(A.y, Z.y, h), D: mix(A.D, Z.D, h), pose: t < .10 ? "c4" : t < .20 ? "c0" : t < .34 ? "c1" : t < .66 ? "c2" : t < .88 ? "c3" : "c4", lift: Math.round(4 * h * (1 - h) * (5 + wide * .17 + Math.abs(up) * .42 + (to === SEATED || from === SEATED ? 6 : 0))), flip: back && !step, face: "busy" }); }
    }
    /* the stone tips under him, and he steps back */
    const on22 = beat.name === "tip" || (beat.name === "back" && !r.fly && u < .5); if (on22) { const t = this.tilt(); r.x += [0, 2, 3, 5][t]; r.ground += [0, 1, 3, 6][t]; r.pose = ["a", "c4", "c3", "c0"][t]; r.face = t ? "oh" : "calm"; if (t === 1 && Math.floor(u * 22) % 2) r.x -= 3; }
    if (beat.name === "back") r.face = "oh"; if (beat.name === "failed" || (beat.name === "fix" && u < .5)) r.face = u < .55 || beat.name === "fix" ? "hm" : "hm"; if (beat.name === "try") r.face = "calm";
    /* this one holds. He makes sure */
    if (beat.name === "stomp") { const h = Math.abs(Math.sin(Math.PI * 2 * u)); r.lift = Math.round(h * (u < .5 ? 13 : 8)); r.fly = r.lift > 1; r.pose = r.lift > 7 ? "c2" : r.lift > 1 ? "c1" : "a"; r.face = "glad"; }
    if (q > when("read", .15) && q < when("to11", .1)) r.face = "glad";
    /* the last stone: the lantern goes down, the stone goes up */
    if (beat.name === "cap") { r.lamp = u > .10 ? "ground" : "hand"; r.carry = u < .20 ? -1 : clamp((u - .44) / .28, 0, 1); r.face = u > .72 ? "glad" : "calm"; if (u > .10 && u < .20) r.pose = "c4"; } if (q >= when("cap", 1)) { r.lamp = "ground"; r.carry = 1; r.face = "glad"; }
    if (r.seat) { r.pose = "b"; r.lamp = "ground"; r.flip = false; } this.act = r;
    const b = this.robot; Object.assign(b, { x: r.x, y: r.ground, D: r.D, pose: r.pose, lift: r.lift, flip: r.flip, idle: !r.fly && !run, mood: r.face === "glad" ? "glad" : "calm" });
  }
  private tilt() { return Math.min(3, Math.floor(done(this.q, "tip") * 4.2)); }
  /** 0 to 1 for the glow of every cairn: those he has passed. The big one waits for its last stone */
  private lit_(k: number) { return k === 5 ? (this.q >= when("cap", .72) ? 1 : 0) : this.q >= [when("to1", .5), when("sit", .5), when("read", .1), when("edit", .1), when("to21", .2)][k] ? 1 : 0; }
  /** everything that glows goes to its place at once */
  private arrive() { this.glow = this.glow.map((_, k) => this.lit_(k)); }

  protected step(dt: number, ticked: boolean) {
    const r = this.robot; if (this.still) { this.place(); this.arrive(); this.look_(0); this.sky(); return false; } if (ticked) r.tick(this.tick);
    let busy = false; const was = this.q; this.rested += dt;
    if (this.led) {
      /* when the page rests in the middle of a hop, he finishes it */
      let to = this.aim; if (this.rested > .17) { const { i, beat, u } = beatAt(to); if (!beat.stay) to = START[i] + (u < .5 ? 0 : beat.px); }
      const d = to - this.q; this.q = Math.abs(d) < .4 ? to : this.q + clamp(d * (1 - Math.exp(-dt / .12)), -8000 * dt, 8000 * dt);
    } else { const d = this.aim - this.q, want = Math.sign(d) * clamp(Math.abs(d) * 1.5 + 40, 40, this.hand !== null ? 2400 : 300 + Math.abs(d) * .25); this.v += (want - this.v) * Math.min(1, dt * 7); if (Math.abs(d) <= Math.abs(this.v * dt) + .3) { this.q = this.aim; this.v = 0; } else this.q += this.v * dt; }
    const speed = dt ? (this.q - was) / dt : 0; this.slow += (speed - this.slow) * Math.min(1, dt / .07); if (Math.abs(this.slow) < 4 && !speed) this.slow = 0; if (this.q !== was || this.slow) busy = true;
    if (this.q !== was) this.happen(was, this.q);
    if (this.came !== this.there || this.left !== this.leave) { const soft = (v: number, to: number) => (Math.abs(to - v) < .0004 || !dt ? to : v + (to - v) * (1 - Math.exp(-dt / .12))); this.came = soft(this.came, this.there); this.left = soft(this.left, this.leave); this.rise_(); busy = true; }
    this.place(); this.watch(); if (this.look_(dt)) busy = true; this.sky();
    if (this.bits.length) { busy = true; this.bits = this.bits.filter((p) => { p.vy += p.g * dt; p.vx *= 1 - dt * 1.6; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; }); }
    for (let k = 0; k < this.glow.length; k++) { const g = this.lit_(k); if (this.glow[k] !== g) { this.glow[k] = Math.abs(g - this.glow[k]) < .02 ? g : this.glow[k] + (g - this.glow[k]) * (1 - Math.exp(-dt * (k === 5 ? 4 : 6))); busy = true; } } return busy;
  }
  /** what q passes on its way makes dust, drops and sparks */
  private happen(from: number, to: number) {
    if (Math.abs(to - from) > 260) return; const on = to > from, hit = (name: string, u = 0) => { const q = when(name, u); return on ? from < q && to >= q : from > q && to <= q; };
    SCORE.forEach((k, i) => { if (!k.hop) return; const n = on ? k.hop[1] : k.hop[0], q = START[i] + k.px * (on ? .9 : .1); if (!(on ? from < q && to >= q : from > q && to <= q) || n === SEATED) return; const s = stone(n), wet = n > 20 && n < 24; this.burst(s.x + (on ? 4 : -4), s.y - 1, wet ? 7 : 9, wet ? WET : DUST, wet ? 70 : 52, wet ? 70 : 34, wet ? 420 : 60, wet ? .5 : .42); if (!wet && Math.abs(Math.sin(n * 7.7)) > .55) this.burst(s.x + 8, s.y + 14, 3, DUST, 26, 12, 460, .7); });
    if (!on) { if (hit("cap", .72)) this.bits = []; return; }
    if (hit("edit", .60)) { const s = stone(17); this.burst(s.x, s.y + 2, 22, DUST, 120, 70, 260, .7); this.burst(s.x - 16, s.y + 8, 5, DUST, 20, 8, 520, .9); this.burst(s.x + 18, s.y + 8, 5, DUST, 20, 8, 520, .9); }
    if (hit("tip", .30)) { const s = stone(22); this.burst(s.x + 14, s.y + 4, 10, WET, 80, 80, 420, .5); this.kick(2.2); } if (hit("back", .1)) { const s = stone(22); this.burst(s.x + 4, s.y + 3, 26, WET, 130, 130, 420, .8); this.kick(-3); }
    if (hit("fix", .50)) { const s = stone(22); this.burst(s.x, s.y + 3, 34, WET, 160, 150, 430, .9); } if (hit("stomp", .5) || hit("stomp", 1)) { const s = stone(22); this.burst(s.x, s.y + 1, 12, WET, 110, 70, 420, .5); }
    if (hit("cap", .72)) { const [x, y] = this.top(); this.burst(x, y + 10, 40, SPARK, 150, 120, 120, 1.3); }
  }
  private kick(v: number) { this.lamp.vs += v * 14; }
  private rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  private burst(x: number, y: number, n: number, cs: readonly (readonly [number, number, number])[], wide: number, high: number, g: number, life: number) { for (let i = 0; i < n && this.bits.length < 140; i++) this.bits.push({ x: x + (this.rand() - .5) * 16, y: y - this.rand() * 2, vx: (this.rand() - .5) * wide * 1.3, vy: -(.25 + this.rand()) * high, g, life: life * (.45 + this.rand() * .75), c: cs[Math.floor(this.rand() * cs.length)] }); }
  /** left upper corner of the last stone when it lies on the cairn, and its place in his fist */
  private top() { return [meta.big[0], meta.big[1] - P[154].ay + 6] as const; }
  private cap() { const t = this.act.carry; if (t < 0) return null; const p = P[154], X = Math.round(meta.big[0] - p.ax), Y = Math.round(meta.big[1] - p.ay); if (t >= 1) return { x: X, y: Y, near: 0 }; const f = this.robot.fist(), x0 = (f ? f.x + 8 : this.act.x + 30) - 11, y0 = (f ? f.y : this.act.ground - 70) - 11, e = t * (2 - t) * .4 + t * .6; return { x: Math.round(mix(x0, X, e)), y: Math.round(mix(y0, Y, t) - 4 * t * (1 - t) * 30), near: .5 * (1 - t) }; }
  private watch() {
    const r = this.robot, q = this.q, c = this.cap(), fall = q > when("edit") && q < when("edited") ? 17 : q > when("fix") && q < when("fixed") ? 22 : 0;
    if (c && this.act.carry < 1) r.watch(c.x + 11, c.y); else if (fall) { const f = this.stoneFall(fall === 17 ? "edit" : "fix"); r.watch(stone(fall).x, stone(fall).y - f.h); } else if (q > when("tip") && q < when("fix")) r.gaze = [1, 1]; else if (q >= when("answer")) r.gaze = [1, -1]; else if (q > when("read") && q < when("to11")) r.gaze = [1, -1]; else r.gaze = [this.tick % 72 < 44 ? 1 : 0, 0];
  }
  /** a stone comes down, touches, jumps a little and lies: height over its place, and which of its three pictures */
  private stoneFall(name: "edit" | "fix") { const u = done(this.q, name), land = name === "edit" ? .60 : .50, t = u / land; if (t < 1) return { h: Math.round(150 * (1 - t * t)), k: t < .55 ? 2 : t < .92 ? 1 : 0, there: u > 0 }; const e = (u - land) / (1 - land); return { h: e < .5 ? Math.round(5 * Math.sin(Math.PI * e * 2)) : 0, k: e > .06 && e < .3 ? 1 : 0, there: true }; }
  /** what belongs to the hour and to the end of the walk */
  private sky() {
    const p = this.q / LONG, late = ease((p - .72) / .28); this.hour = late ? hourAt(1 + late * .42) : HOURS.moon; if (this.left) this.hour = dimmed(this.hour, 1 - .93 * ease(this.left / .62)); this.falling = .30 + .34 * late; this.disc.y = LEVEL - 74 + 52 * ease((p - .70) / .20); const a_ = done(this.q, "answer"), n = FAR - 7;
    for (let i = 0; i < FAR; i++) { const [x, y] = LIGHTS[i], s = i < 7 ? (i ? .62 : 1) : clamp(a_ * (n + 3) - (i - 7), 0, 1) * (i === 7 ? 1.3 : .8); this.far.set([x, y, s * (i < 7 && this.still ? 1 : 1)], i * 3); }
  }
  protected uniforms() {
    const g = this.gl, u = this.u, read = clamp((this.q - when("read", .05)) / (when("read", .85) - when("read", .05)), 0, 1), gone = ease((this.q - when("to12")) / 200), x0 = meta.gems[0][0], t = this.still ? 0 : this.tick;
    g.uniform1f(u.uFoot, this.foot); g.uniform1f(u.uLow, this.low_); if (this.print) g.uniform4fv(u.uQuiet, [0, this.foot + 8, this.grid.w, this.grid.h, ...new Array(QUIET * 4 - 4).fill(0)]); g.uniform4f(u.uRead, x0 - 95 + read * 210, 92, read > 0 ? 1 - .72 * gone : 0, 0);
    const f = this.far.slice(); for (let i = 0; i < FAR; i++) f[i * 3 + 2] *= .9 + .12 * Math.sin(t * .31 + i * 2.3); g.uniform3fv(u.uFarL, f);
    /* awake, they also throw more of their colour on the ground */
    const wake = read * (1 - .7 * gone); meta.gems.forEach(([x, y, D, h, v], i) => { const e = this.at(x, y, D), R = (.35 + .30 * h) * (Math.abs(x - x0) < 100 ? 1 + 1.1 * wake : 1); this.gems.set([e[0], e[1] - .1 * h, e[2] + h * .45, v ? R : -R], i * 4); }); g.uniform4fv(u.uGem, this.gems);
  }
  /** the still picture of one stop */
  portrait(stop: number, x: number, y: number, w: number, h: number) { (this as { still: boolean }).still = true; this.led = false; this.q = this.aim = REST[stop]; this.place(); this.arrive(); this.sky(); this.robot.tick(0); const p = this.path() + pan(this.q), X = Math.round(p) + x, Y = Math.round(this.level_()) + y; Object.assign(this.lamp, this.rest(), { power: 1, swing: 0, D: this.reach() }); this.foot = 26 - y; this.print = true; TRAIL.layers![0].y = Math.min(0, h - 64 + y); return { x: X, y: Y, w, h, src: this.photograph(X, Y, w, h, -x, Y + LEVEL - Math.round(this.level_())) }; }

  // ---------------------------------------------------------------- the lantern
  protected rest() { const a_ = this.act, f = a_.lamp === "hand" ? this.robot.fist() : null; if (f) return f; return a_.seat || Math.abs(a_.x - SEAT.x) < 60 ? { x: SEAT.x + 38, y: SEAT.y - 8 } : { x: Math.round(a_.x) + 18, y: Math.round(a_.ground) - 35 }; }
  protected inHand() { return this.act.lamp === "hand" && this.robot.fist() !== null; }
  protected reach() { return this.act.seat ? 15.3 : this.act.lamp === "ground" ? this.act.D - .75 : this.act.D - 1.2; }

  // ---------------------------------------------------------------- who is in the picture
  protected look() { const f = this.cap(), a_ = this.act; return [this.robot.key(this.tick), a_.face, a_.seat, this.tilt(), Math.round(done(this.q, "back") * 40), this.stoneFall("edit"), this.stoneFall("fix"), f && [f.x, f.y], this.near_(SEAT.x), this.birds().join(), this.bits.map((p) => [Math.round(p.x), Math.round(p.y)])].map((x) => (typeof x === "object" ? JSON.stringify(x) : x)).join(); }
  private near_(x: number) { return x > this.off.x - 70 && x < this.off.x + this.grid.w + 70; }
  private lay(id: number, at: { x: number; y: number; D: number }, dx: number, dy: number, near = 0, tolerance = .3) { const p = P[id]; if (this.near_(at.x)) this.piece(this.parts[id], Math.round(at.x - p.ax + dx), Math.round(at.y - 1 - p.ay + dy), 16 - at.D + near, tolerance); }
  /** a small group of birds that slept on the arch. They leave when he comes, and cross the moon */
  private birds() { const u = (this.q - when("to14")) / (when("edited", .4) - when("to14")); if (u <= 0 || u >= 1) return []; const o: [number, number, number][] = []; for (let i = 0; i < 6; i++) { const t = clamp((u - i * .045) / .74, 0, 1); if (t <= 0 || t >= 1) continue; const x = 962 + i * 11 - t * (60 + i * 9) + t * t * (190 - i * 16), y = 92 + (i % 3) * 5 + Math.sin(t * 3 + i) * 5 + 46 * Math.sin(t * 2.2) - t * t * (150 + i * 8); o.push([Math.round(x), Math.round(y), Math.floor(t * 30 + i * 1.7) % 3]); } return o; }
  protected cast() {
    const r = this.robot, a_ = this.act, q = this.q;
    if (this.near_(SEAT.x)) { this.contact(SEAT.x, SEAT.y + 19, 36, 5, .5); this.sprite("p", SEAT.x - 39, SEAT.y - 9, 16.6, { thick: .5 }); }
    const w = this.stoneFall("edit"), f = this.stoneFall("fix"), S17 = stone(17), S22 = stone(22), tip = this.tilt(), gone = done(q, "back");
    if (w.there && w.h <= 5) this.lay(100 + w.k, S17, 0, -w.h, .12, .7); if (f.there && f.h <= 5) this.lay(120 + f.k, S22, 0, -f.h, .12, .7);
    if (gone < 1) this.lay(110 + (gone > 0 ? 3 : tip), S22, gone * 7, [0, 1, 2, 4][tip] + (gone > 0 ? gone * 24 : 0), gone > 0 ? -gone * 1.1 : 0, gone > 0 ? .06 : .3);
    const c_ = this.cap(); if (c_ && a_.carry >= 1) this.piece(this.parts[154], c_.x, c_.y, 0, .3);
    if (!r.lift || r.lift < 14) this.contact(r.x, r.y - 2, 17, 4, r.lift ? .7 : .45); r.draw(this); if (a_.face === "oh" || a_.face === "hm") this.mien(a_.face);
    if (w.there && w.h > 5) this.lay(100 + w.k, S17, 0, -w.h, .5, .9); if (f.there && f.h > 5) this.lay(120 + f.k, S22, 0, -f.h, .5, .9); if (c_ && a_.carry < 1) this.piece(this.parts[154], c_.x, c_.y, 16 - a_.D + c_.near + .9, .9);
    const all: [number, number, readonly [number, number, number]][] = this.bits.map((p) => [Math.round(p.x), Math.round(p.y), p.c]);
    for (const [x, y, k] of this.birds()) for (const [i, j] of [[[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]], [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]], [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]]][k]) all.push([x + i, y + j, [18, 20, 52]]);
    const seen = all.filter(([x, y]) => x >= this.off.x && x < this.off.x + this.grid.w && x >= 0 && x < this.mw && y >= 0 && y < this.mh);
    if (seen.length) { let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const [x, y] of seen) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } this.touch(x0, y0, x1 - x0 + 1, y1 - y0 + 1); for (const [x, y, c] of seen) this.speck(x, y, c); }
  }
  /** one pixel in the air. It takes the distance of what is behind it, so that it throws no shadow; before the sky it hangs far back */
  private speck(x: number, y: number, c: readonly number[]) { this.dot(x, y, c); const o = (y * this.def.size[0] + x) * 4, V = this.live[2]; if (V[o] || V[o + 1]) return; const n = Math.round(clamp(1 - (18.6 - C.near) / C.range, 0, 1) * 65535); V[o] = n >> 8; V[o + 1] = n & 255; }
  /** two faces he only makes here: a stone that gives way, and thinking about it */
  private mien(k: "oh" | "hm") {
    const r = this.robot, c = r.corner(), [x0, y0, x1, y1] = robot5.face[r.pose], w = robot5.rects[r.pose][2], X = c.x + (r.flip ? w - 1 - x1 : x0), cx = X + Math.floor((x1 - x0 + 1) / 2), cy = c.y + y0 + Math.floor((y1 - y0 + 1) / 2), gx = r.gaze[0], gy = Math.min(1, r.gaze[1]);
    for (let j = -4; j <= 5; j++) for (let i = -8; i < 8; i++) this.dot(cx + i + (r.pose === "a" ? 0 : 0), cy + j, [10, 11, 30]); const p = (i: number, j: number) => this.dot(cx + i + gx, cy + j + gy);
    if (k === "oh") { for (const s of [-5, 3]) for (let i = 0; i < 2; i++) for (let j = -3; j < 0; j++) p(s + i, j); for (const [i, j] of [[-1, 2], [0, 2], [-2, 3], [1, 3], [-1, 4], [0, 4]]) p(i, j); }
    else { for (const s of [-6, 3]) { for (let i = 0; i < 3; i++) p(s + i, -1); p(s + 1, -2); } for (let i = -2; i < 2; i++) p(i, 3); }
  }
}
