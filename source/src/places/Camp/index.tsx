import { useEffect, useRef } from "react";
import { Living } from "../../world/Living";
import type { CampProps } from "../types";
import still0 from "./still-0.webp"; import still1 from "./still-1.webp"; import stills from "./stills.json";
import { CampWorld } from "./world";
export { parts } from "./world";

/** A long wall of rock with five painted faces behind a small fire. `scroll` lets the cairn grow and the fire bring one face after the other out of the rock (see timeline.ts for the moments).
    `who` lights one of the five on top of it, null gives it back to the scroll. onWho is called when the visitor touches a face. */
export default function Camp({ who, onWho, still, scroll }: CampProps) {
  const world = useRef<CampWorld | null>(null), now = useRef({ who, onWho, scroll }); now.current = { who, onWho, scroll };
  useEffect(() => world.current?.who(who), [who]);
  useEffect(() => scroll.on((p) => world.current?.go(p)), [scroll]);
  return <Living<CampWorld> lamp make={(c) => new CampWorld(c, still, now.current.scroll.get())} onWorld={(w) => { world.current = w; if (w) { w.go(now.current.scroll.get()); w.who(now.current.who); } }} still={(w) => (w.grid.h > w.grid.w ? { src: still1, ...stills[1] } : { src: still0, ...stills[0] })}
    touch={(section, get) => { const ours = (e: Event) => !(e.target as Element).closest?.("[data-keep], a, button, input"), at = (e: MouseEvent) => { const b = section.getBoundingClientRect(); return get()?.whose(e.clientX - b.left, e.clientY - b.top) ?? null; };
      const click = (e: MouseEvent) => { if (!ours(e)) return; const n = at(e); if (n !== null || now.current.who !== null) now.current.onWho(n === now.current.who ? null : n); }, move = (e: PointerEvent) => { if (e.pointerType === "mouse") section.style.cursor = ours(e) && at(e) !== null ? "pointer" : ""; };
      section.addEventListener("click", click); section.addEventListener("pointermove", move); return () => { section.removeEventListener("click", click); section.removeEventListener("pointermove", move); section.style.cursor = ""; }; }} />;
}
