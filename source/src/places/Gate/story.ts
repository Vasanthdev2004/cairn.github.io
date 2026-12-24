/* What happens at the gate, as numbers. Everything here is a plain function: of the way the page has been scrolled (story), or of the seconds since a call was picked (clip).
   So every moment can be drawn from nothing, forwards and backwards, and a jump from .1 to .9 lands on a whole picture. WHEN things happen stands in src/data/story.ts, in windows. */
import { CALLS, type Result } from "../../data/calls";
import { COMES, GOES, KNOCKS, ROLL, SNOW, STORY, THROUGH, between, comes } from "../../data/story";
export type Moment = {
  /** the walk: 0 far away, 1 in front of the gate, 2 through it */ walk: number;
  /** the stone: 0 closes the pass, 1 has rolled all the way */ roll: number;
  /** the call, a small light: 0 in his lantern, 1 at the stone, 2 through and gone */ call: number; /** its strength */ light: number; /** 1: it hangs in the gap and waits */ wait: number;
  /** the mark on the stone glows; how many of its nine stones */ mark: number; count: number;
  /** 0 amber, 1 ice */ cold: number; left: number; right: number; /** the left lamp swells and fades */ pulse: number;
  /** the slab of snow from the edge, 0 to 1; embers of a refused call, 0 to 1 */ fall: number; ember: number;
  /** above one half he has turned round and looks at you */ turn: number; /** 0 to 1: the place comes, what is near before what is far */ come: number; /** 1: nothing is drawn behind the gate, the next place is seen through it. Its light is then the moon's (`pale`) */ hole: number; pale: number; /** hour before and behind the gate, see hourAt() */ hour: number; dawn: number; snow: number;
};
export const CLOSED: Moment = { walk: 1, roll: 0, call: 0, light: 0, wait: 0, mark: 0, count: -1, cold: 0, left: .9, right: .9, pulse: 0, fall: 0, ember: 0, turn: 0, come: 1, hole: 0, pale: 0, hour: 2, dawn: 2.45, snow: .9 };

const clamp = (v: number) => Math.min(1, Math.max(0, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t, part = (v: number, a: number, b: number) => clamp((v - a) / (b - a)), ease = (t: number) => t * t * (3 - 2 * t), late = (t: number) => t * t * (2.2 - 1.2 * t);
/** a heavy thing: it hardly wants to start, and stops with a small roll back */
const heavy = (t: number) => { const u = clamp(t); return u < .86 ? 1.035 * Math.pow(u / .86, 2.1) * (2.1 - 1.1 * (u / .86)) : 1.035 - .035 * ease((u - .86) / .14); };
export const mixed = (a: Moment, b: Moment, t: number): Moment => t <= 0 ? a : t >= 1 ? b : (Object.fromEntries((Object.keys(a) as (keyof Moment)[]).map((k) => [k, a[k] + (b[k] - a[k]) * t])) as Moment);
export const HALF = .475, /** how fast the stone gathers way when it closes, and how fast it rolls then: parts of its way, per second */ PULL = 1.6, SHUTS = .95, LONG = STORY.control.long;

/** the calls come a little before their words, and SECONDS of a clip are one window of scrolling. From one answer to the next the gate turns straight from the old picture to the new one, within TURN windows: it never closes in between */
const EARLY = .05, SECONDS = 9.5, TURN = .15, /** the stone starts to close so many windows before a refused call comes */ LEAD = .14, /** where he waits in the cleft while the headline stands there */ WAIT = [.39, .435] as const;
const COME = KNOCKS.map((k) => ({ at: k.at - EARLY, result: CALLS[k.call].result }));
/** the whole way, 0 to 1 */
export function story(p: number): Moment {
  const w = p * LONG, k = COME.reduce((n, c, i) => (w >= c.at ? i : n), -1); let m = { ...CLOSED };
  if (k >= 0) {
    const c = COME[k]; m = clip(c.result, (w - c.at) * SECONDS);
    if (k) { const old = ending(COME[k - 1].result), t = ease(part(w, c.at, c.at + TURN)), end = ending(c.result); m.roll = mix(old.roll, end.roll, t); for (const n of ["left", "right", "pulse"] as const) m[n] = mix(old[n], m[n], t); }
  }
  /* a call that is refused finds the stone closed: it rolls back while that call is still on its way */
  const next = COME[k + 1]; if (next?.result === "shut") { const t = ease(part(w, next.at - LEAD, next.at)); m.roll *= 1 - t; m.light *= 1 - t; } else if (k >= 0 && COME[k].result === "shut") m.roll = 0;
  /* every answer keeps its picture until its words have gone */ m = mixed(m, CLOSED, ease(part(w, STORY.control.cues.answer[2], STORY.control.cues.answer[3] + .14)));
  m.walk = w < COMES[1] ? WAIT[0] * Math.sin(between(w, COMES) * Math.PI / 2) : w < GOES[0] ? mix(...WAIT, part(w, COMES[1], GOES[0])) : mix(WAIT[1], 1, ease(between(w, GOES)));
  m.come = comes("control", w); m.hour = 1.4 + .6 * ease(part(w, .1, 1)); m.snow = (.3 + .6 * ease(between(w, SNOW))) * m.come;
  /* the last time nobody asks: the nine stones light up one after the other, and it opens for him. Behind it lies the next place itself */
  if (w > ROLL[0] - .3) { const a = part(w, ROLL[0] - .3, ROLL[0] - .02); m.count = 8.99 * a - .01; m.mark = ease(part(a, 0, .12)) * (1 - .85 * ease(between(w, ROLL))); m.roll = heavy(part(w, ROLL[0], ROLL[1] + .05)); m.left = m.right = .9 + .35 * ease(part(w, ROLL[0] - .05, ROLL[1])); }
  if (w >= ROLL[0]) { m.hole = 1; m.pale = 1; m.snow *= 1 - .7 * between(w, ROLL); }
  if (w > THROUGH[0]) m.walk = 1 + ease(between(w, THROUGH));
  return m;
}

/** how long the picture of a picked call runs, in seconds. After that it stands */
export const TIME: Record<Result, number> = { open: 2.3, ask: 2, shut: 3.4 };
/** how long the stone needs to close from here, in seconds */
export const closing = (roll: number) => { const run = SHUTS / PULL, first = SHUTS * run / 2; return roll < first ? Math.sqrt(2 * Math.max(0, roll) / PULL) : run + (roll - first) / SHUTS; };
/** when the light of a picked call reaches the stone */
export const HIT = .56;
/** a picked call, t seconds ago. The gate is taken as closed at t = 0: whoever plays it leads over from where it was */
export function clip(r: Result, t: number): Moment {
  const m: Moment = { ...CLOSED }, hit = HIT; m.light = ease(part(t, 0, .12)); m.call = ease(part(t, .05, hit));
  if (r === "open") { m.count = 8.99 * part(t, hit, hit + .18) - .01; m.mark = ease(part(t, hit, hit + .08)) * (1 - .85 * ease(part(t, 1, 2))); m.roll = heavy(part(t, hit + .10, 2.05)); m.call += late(part(t, 1.15, 1.9)); m.light *= 1 - ease(part(t, 1.7, 1.95)); m.left = m.right = .9 + .35 * ease(part(t, hit, 1.1)); }
  else if (r === "ask") { m.count = 4.99 * part(t, hit, hit + .2) - .01; m.mark = ease(part(t, hit, hit + .08)); m.roll = heavy(part(t, hit + .1, 1.45)) * HALF; m.wait = ease(part(t, .9, 1.5)); m.pulse = ease(part(t, 1.1, 1.6)); m.right = .9 - .82 * ease(part(t, .8, 1.3)); m.turn = part(t, 1.55, 1.62); }
  /* shut: the light goes out, frost runs over the gate, and it stays like that */
  else { const out = 1 - ease(part(t, hit, hit + .1)); m.light *= 1 - part(t, hit, hit + .04); m.count = 8.99; m.mark = ease(part(t, hit, hit + .05)) * (1 - .75 * ease(part(t, .9, 1.7))); m.cold = part(t, hit, hit + .1); m.ember = part(t, hit, 1.9); m.fall = part(t, .8, 3.3); m.left = m.right = .9 * out + .42 * ease(part(t, .75, .95)); }
  return m;
}
/** the picture a result ends with, for readers who want no motion and for the still pictures */
export const ending = (r: Result): Moment => clip(r, TIME[r]);
