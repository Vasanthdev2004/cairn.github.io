import { useEffect, useRef } from "react";
import { CLIMB, STORY, between, goes } from "../../data/story";
import { Living, type Still } from "../../world/Living";
import type { LanternProps } from "../types";
import { Lantern as World } from "./world";
import still0 from "./still.webp";

/** the climb takes its own part of the way through the section */
const climbed = (p: number) => between(p * STORY.top.long, CLIMB), left = (p: number) => goes("top", p * STORY.top.long);

/** The first screen. At position 0 the camera rests, and the lantern follows the hand. `scroll` carries the light up the mountain: the cairns catch fire one after the other, the camera rises, the near stones sink away.
    `onWorld` gives the world to the work panel (setPose, place, clear) while it exists. What the visitor has built stays built. */
export default function Lantern(props: LanternProps) {
  const { scroll, still } = props, world = useRef<World | null>(null), kept = useRef<number[] | null>(null), now = useRef(props); now.current = props;
  useEffect(() => { if (still) return; const go = (p: number) => world.current?.follow(climbed(p), left(p)); go(scroll.get()); return scroll.on(go); }, [scroll, still]);
  return <Living<World> hand lamp room=".hero" words="[data-sheet]" make={(c) => { const p = now.current, w = new World(c, p.still, 1); if (kept.current) w.work = kept.current; if (!p.still) w.follow(climbed(p.scroll.get()), left(p.scroll.get())); return w; }}
    onWorld={(w) => { if (!w && world.current) kept.current = world.current.work; world.current = w; now.current.onWorld(w); }}
    still={(): Still => ({ src: still0, x: 0, y: -260, w: 900, h: 670, soft: true })} />;
}
