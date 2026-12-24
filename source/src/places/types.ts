import type { Result } from "../data/calls";
import type { WayId } from "../data/ways";
import type { Lantern } from "./Lantern/world";

/** Where the visitor is inside a section, 0 to 1. It is the true position, not smoothed: a place follows it softly by itself (about 120 ms).
    `on` calls back at most once for each picture, only when the position has changed, and returns the function that ends it. Never put the number into React state. */
export type Scroll = { get(): number; on(fn: (p: number) => void): () => void };

type Common = {
  /** the reader asked for less motion */ still: boolean;
  /** the story. Any position is a complete picture, forwards and backwards. When the page does not tell a story (less motion, a very low window, paper)
      it stays at one good moment, and the other props decide alone. At which position what happens stands in src/data/story.ts: import it, do not copy the numbers */
  scroll: Scroll;
};
export type LanternProps = Common & { /** gets the world while it exists, for the work panel: setPose, place, clear, nudge */ onWorld: (w: Lantern | null) => void };
export type TrailProps = Common & { stop: number; onStop: (n: number) => void };
export type GateProps = Common & { result: Result; knock: number };
export type ValleyProps = Common & { way: WayId; onWay: (way: WayId) => void };
export type FireProps = Common & { /** the flame, as a hex colour */ colour: string; local: boolean };
export type CampProps = Common & { who: number | null; onWho: (n: number | null) => void };
export type SummitProps = Common & { /** cairns the visitor built on the first screen, 0 to 6 */ built: number };
