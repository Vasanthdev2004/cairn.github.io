/* The way of the scroll through the valley, 0 to 1. The moments are those of src/data/story.ts */
import { STORY, VALLEY as V } from "../../data/story";
const s = STORY["keep-going"], at = (w: number) => w / s.long;
export const TIMES = { /** the first words begin to be lit, and can be read */ words: at(s.cues.head[0]), read: at(s.cues.head[1]), /** and are gone */ gone: [at(s.cues.head[2]), at(s.cues.head[3] + .06)], up: at(V.up), ways: s.cues.ways.map(at), run: at(V.run), all: at(V.all), end: at(V.end) };
/** which way is on its turn at p: 0 to 4, or null before the first and at the end */
export const wayAt = (p: number) => { if (p < TIMES.ways[0] || p >= TIMES.all) return null; let k = 0; TIMES.ways.forEach((t, i) => { if (p >= t) k = i; }); return k; };
