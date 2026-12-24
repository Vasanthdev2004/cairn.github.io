import { useEffect, useRef } from "react";
import { Living } from "../../world/Living";
import type { FireProps } from "../types";
import { FireWorld } from "./world";
import far from "./still-0.webp"; import near from "./still-1.webp"; import farHigh from "./still-2.webp"; import nearHigh from "./still-3.webp"; import stills from "./stills.json";
export { parts } from "./world";
const STILLS = [far, near, farHigh, nearHigh];
/** The lantern, enormous. `scroll` brings you to it and round it, `colour` is its flame, `local` shuts it: the light stays in a small circle. */
export default function Fire({ colour, local, still, scroll }: FireProps) {
  const world = useRef<FireWorld | null>(null), shown = useRef(-1), now = useRef({ colour, local, still, scroll }); now.current = { colour, local, still, scroll };
  useEffect(() => { world.current?.colour(colour); }, [colour]);
  useEffect(() => { world.current?.local(local); }, [local]);
  useEffect(() => scroll.on((p) => { const w = world.current; if (!w) return; w.scroll(p); /* without WebGL the nearest still picture stands in */ if (w.nearest(stills).n !== shown.current) w.onStill?.(); }), [scroll]);
  return <Living<FireWorld> make={(c) => new FireWorld(c, now.current.still, now.current.colour, now.current.local, now.current.scroll.get())} onWorld={(w) => { world.current = w; }} still={(w) => { const s = w.nearest(stills); shown.current = s.n; return { src: STILLS[s.n], ...s.box }; }} />;
}
