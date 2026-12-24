/* The robot at 49 pixels. */
import colour from "./robot9-a.webp"; import facing from "./robot9-b.webp"; import lantern from "./robot9-l.webp"; import info from "./robot9.json";
import type { RobotArt } from "../types";
export const robot9: RobotArt = { ...info, colour, facing, lantern };
