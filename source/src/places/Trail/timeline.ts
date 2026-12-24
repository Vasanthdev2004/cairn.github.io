/* The score of the walk. Its place in the page's own time: WALK in src/data/story.ts. One number q runs from 0 to LONG and everything in the picture follows from it, so the walk can stand anywhere, run backwards and jump.
   Nothing here is heavy: the page may import it for its words. */
export type Beat = { name: string; /** length: pixels of scrolling at 1440 x 900 */ px: number; /** a hop from one stone to another */ hop?: [number, number]; /** it may stand still in the middle of this beat */ stay?: boolean };
const hops = (from: number, to: number, px = 72): Beat[] => Array.from({ length: to - from }, (_, i) => ({ name: `to${from + i + 1}`, px, hop: [from + i, from + i + 1] as [number, number] }));
export const SEATED = 5.5;      /* a place of its own between two stones: the heap he sits on */
export const SCORE: Beat[] = [
  { name: "ask", px: 90, stay: true }, ...hops(0, 5),
  { name: "sit", px: 62, hop: [5, SEATED] }, { name: "plan", px: 176, stay: true }, { name: "rise", px: 66, hop: [SEATED, 6] }, ...hops(6, 10),
  { name: "read", px: 186, stay: true }, { name: "read-on", px: 80, stay: true }, ...hops(10, 15),
  { name: "edit", px: 140 }, { name: "edited", px: 116, stay: true }, ...hops(15, 21),
  { name: "try", px: 82, hop: [21, 22] }, { name: "tip", px: 84 }, { name: "back", px: 58, hop: [22, 21] }, { name: "failed", px: 140, stay: true },
  { name: "fix", px: 136 }, { name: "fixed", px: 44, stay: true }, { name: "again", px: 78, hop: [21, 22] }, { name: "stomp", px: 70 }, ...hops(22, 25),
  { name: "cap", px: 210 }, { name: "answer", px: 210, stay: true }, { name: "done", px: 60, stay: true },
];
const at_: number[] = []; let sum = 0; for (const b of SCORE) { at_.push(sum); sum += b.px; }
export const LONG = sum;
export const START = at_;
/** where a beat begins (u = 0) or ends (u = 1), as q */
export const when = (name: string, u = 0) => { const i = SCORE.findIndex((b) => b.name === name); return at_[i] + SCORE[i].px * u; };
/** the beat of a moment, and how much of it is done */
export const beatAt = (q: number) => { let i = SCORE.length - 1; while (i > 0 && at_[i] > q) i--; return { i, beat: SCORE[i], u: Math.min(1, Math.max(0, (q - at_[i]) / SCORE[i].px)) }; };
/** 0 before a beat, 1 after it */
export const done = (q: number, name: string) => { const i = SCORE.findIndex((b) => b.name === name); return Math.min(1, Math.max(0, (q - at_[i]) / SCORE[i].px)); };

/** where he rests for each of the six stops, as q */
export const REST = [0, when("plan", .5), when("read-on", .3), when("edited", .5), when("fixed", .5), LONG];
/** a stop begins when he sets foot on it */
const FROM = [0, when("sit", .6), when("read"), when("edit"), when("try", -.2), when("cap", .72)];
/** when he sets off for the next stop, 0 to 1 */
export const LEAVES = ["to1", "rise", "to11", "to16", "to23", "done"].map((n) => when(n) / LONG);
/** for the page: the stop that belongs to a scroll position, 0 to 1 */
export const stopAt = (p: number) => { let n = 0; FROM.forEach((q, i) => { if (p * LONG >= q) n = i; }); return n; };
/** for the page: when something happens that the words tell about, 0 to 1 */
export const MOMENT = { plan: when("sit", .6) / LONG, read: when("read") / LONG, lit: when("read", .8) / LONG, edit: when("edit") / LONG, landed: when("edit", .6) / LONG, test: when("try", -.2) / LONG, failed: when("tip", .35) / LONG, fix: when("fix", .5) / LONG, passed: when("stomp", .5) / LONG, done: when("cap", .72) / LONG, answer: when("answer") / LONG };
