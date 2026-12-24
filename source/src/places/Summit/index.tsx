import { useEffect, useRef } from "react";
import { Living } from "../../world/Living";
import type { SummitProps } from "../types";
import { SummitWorld } from "./world";
import dawn from "./still-0.webp"; import day from "./still-1.webp"; import dawnHigh from "./still-2.webp"; import dayHigh from "./still-3.webp"; import stills from "./stills.json";
export { parts } from "./world";
const STILLS = [dawn, day, dawnHigh, dayHigh];
/** Sunrise above a sea of cloud. `scroll` raises the sun, `built` says how many of the six cairns of the way glow. */
export default function Summit({ built, still, scroll }: SummitProps) {
  const world = useRef<SummitWorld | null>(null), shown = useRef(-1), now = useRef({ built, still, scroll }); now.current = { built, still, scroll };
  useEffect(() => { world.current?.cairns(built); }, [built]);
  useEffect(() => scroll.on((p) => { const w = world.current; if (!w) return; w.scroll(p); /* without WebGL the nearest still picture stands in */ if (w.nearest(stills).n !== shown.current) w.onStill?.(); }), [scroll]);
  return <Living<SummitWorld> touch={eyes} make={(c) => new SummitWorld(c, now.current.still, now.current.built, now.current.scroll.get())} onWorld={(w) => { world.current = w; }} still={(w) => { const s = w.nearest(stills); shown.current = s.n; return { src: STILLS[s.n], ...s.box }; }} />;
}
/** the robot looks where the mouse is */
function eyes(section: HTMLElement, world: () => SummitWorld | null) {
  const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = section.getBoundingClientRect(); world()?.watch({ x: e.clientX - b.left, y: e.clientY - b.top }); }, leave = () => world()?.watch(null);
  section.addEventListener("pointermove", move, { passive: true }); section.addEventListener("pointerleave", leave); return () => { section.removeEventListener("pointermove", move); section.removeEventListener("pointerleave", leave); };
}
