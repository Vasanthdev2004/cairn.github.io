import { useEffect, useRef } from "react";
import { Living, type Still } from "../../world/Living";
import type { TrailProps } from "../types";
import { TrailWorld } from "./world";
import still0 from "./still-0.webp"; import still1 from "./still-1.webp"; import still2 from "./still-2.webp"; import still3 from "./still-3.webp"; import still4 from "./still-4.webp"; import still5 from "./still-5.webp";
import stills from "./stills.json";
import { stopAt } from "./timeline";
import { STORY, WALK, between, comes, goes } from "../../data/story";
export { parts } from "./world";
const STILLS = [still0, still1, still2, still3, still4, still5];

/** the walk takes its own part of the way through the section */
const walked = (p: number) => between(p * STORY.agent.long, WALK), come = (p: number) => comes("agent", p * STORY.agent.long), gone = (p: number) => goes("agent", p * STORY.agent.long);

/** The path from the first word to the finished cairn. `scroll` walks him: any position is a picture, forwards and backwards. `stop` 0 to 5 sends him to a stop; the next scrolling takes over again.
    Pulling or touching the path calls onStop: the page scrolls to that stop. */
export default function Trail(props: TrailProps) {
  const { stop, scroll, still } = props, world = useRef<TrailWorld | null>(null), now = useRef(props); now.current = props;
  useEffect(() => { world.current?.go(stop); }, [stop]);
  useEffect(() => { if (still) return; world.current?.arrives(come(scroll.get()), gone(scroll.get())); world.current?.follow(walked(scroll.get())); let last = -1; return scroll.on((at) => { const w = world.current, p = walked(at); if (!w) return; w.arrives(come(at), gone(at)); w.follow(p); /* without WebGL the still picture goes from stop to stop */ const n = stopAt(p); if (n !== last) { last = n; w.stop = n; w.onStill?.(); } }); }, [scroll, still]);
  return <Living<TrailWorld> lamp make={(c) => { const p = now.current; const w = new TrailWorld(c, p.still, p.stop, p.still ? null : walked(p.scroll.get())); w.arrives(p.still ? 1 : come(p.scroll.get()), p.still ? 0 : gone(p.scroll.get())); return w; }} onWorld={(w) => { world.current = w; }}
    still={(w): Still => { const p = now.current, n = p.still ? w.stop : stopAt(walked(p.scroll.get())); return { src: STILLS[n], ...stills[n] }; }} touch={(section, get) => drag(section, get, (n) => now.current.onStop(n))} />;
}

/** Mouse and finger on the path. A finger that moves up or down still scrolls the page: the browser decides that before we hear of it (touch-action) */
function drag(section: HTMLElement, get: () => TrailWorld | null, tell: (n: number) => void) {
  let id = -1, x0 = 0, from = 0, last = 0, speed = 0, time = 0, pulling = false; const ours = (e: Event) => !(e.target as Element).closest?.("[data-keep], a, button, input"), before = section.style.touchAction; section.style.touchAction = "pan-y";
  const down = (e: PointerEvent) => { const w = get(); if (!w || e.button || !ours(e)) return; id = e.pointerId; x0 = last = e.clientX; from = w.middle; pulling = false; speed = 0; time = e.timeStamp; if (e.pointerType === "mouse") e.preventDefault(); };
  const move = (e: PointerEvent) => {
    const w = get(); if (e.pointerId !== id) { if (e.pointerType === "mouse" && !e.buttons) section.style.cursor = ours(e) ? "grab" : ""; return; } if (!w) return; if (!pulling && Math.abs(e.clientX - x0) > 6) { pulling = true; section.setPointerCapture(id); section.style.cursor = "grabbing"; }
    if (!pulling) return; const dt = Math.max(1, e.timeStamp - time); speed = speed * .6 + ((e.clientX - last) / dt) * .4; last = e.clientX; time = e.timeStamp; w.drag(from - (e.clientX - x0) / w.scale);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return; const w = get(); id = -1; section.style.cursor = e.pointerType === "mouse" ? "grab" : ""; if (!w) return;
    if (pulling) { pulling = false; const v = e.timeStamp - time > 90 ? 0 : speed, n = w.nearest(from - (e.clientX - x0) / w.scale - (v * 180) / w.scale); w.stop = n; w.drag(null); tell(n); }
    else if (e.type === "pointerup") tell(w.nearest(w.column(e.clientX - section.getBoundingClientRect().left)));
  };
  section.addEventListener("pointerdown", down); section.addEventListener("pointermove", move); section.addEventListener("pointerup", up); section.addEventListener("pointercancel", up);
  return () => { section.style.touchAction = before; section.removeEventListener("pointerdown", down); section.removeEventListener("pointermove", move); section.removeEventListener("pointerup", up); section.removeEventListener("pointercancel", up); };
}
