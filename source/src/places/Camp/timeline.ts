/* The way of the scroll through the camp, 0 to 1. The moments are those of src/data/story.ts */
import { CAMP as C, STORY } from "../../data/story";
const s = STORY.team, at = (w: number) => w / s.long;
export const TIMES = { fire: at(C.fire), stone: at(C.stone), dozen: at(C.dozen), faces: s.cues.people.map(at), run: at(C.run), all: at(C.all), end: at(C.end) };
