/* Cairn's robot as on the first screen: 3 banner pixels are 1 of ours, he is about 150 pixels tall. a stands, b reads, c runs, p is his heap of stones. */
import colour from "./robot3-a.webp"; import facing from "./robot3-b.webp"; import lantern from "./robot3-l.webp";
import type { RobotArt } from "../types";
export const robot3: RobotArt = { colour, facing, lantern, size: 1, rects: { a: [0, 0, 117, 152], b: [119, 2, 134, 150], c: [255, 5, 116, 147], p: [373, 2, 134, 150] }, face: { a: [43, 45, 64, 58], b: [64, 44, 84, 57], c: [67, 44, 86, 58] }, lamp: { w: 27, h: 56, x: 13, y: 34, fist: 10 } };
