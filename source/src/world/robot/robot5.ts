/* The robot at 90 pixels, for views from further away.
   a stands, b reads, p is his heap of stones, c0 to c4 are the steps of one hop: gathers, pushes off, flies, reaches, lands. */
import colour from "./robot5-a.webp"; import facing from "./robot5-b.webp"; import lantern from "./robot5-l.webp"; import info from "./robot5.json";
import type { RobotArt } from "../types";
export const robot5: RobotArt = { ...info, colour, facing, lantern };
