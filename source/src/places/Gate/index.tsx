import { useEffect, useRef } from "react";
import { NARROW, cueOf } from "../../data/story";
import { Living, type Still } from "../../world/Living";
import type { GateProps } from "../types";
import { GateWorld, type Words } from "./world";
import stills from "./stills.json"; import "./gate.css";
import w0 from "./still-0.webp"; import w1 from "./still-1.webp"; import w2 from "./still-2.webp"; import w3 from "./still-3.webp"; import w4 from "./still-4.webp"; import w5 from "./still-5.webp"; import u0 from "./still-6.webp"; import u1 from "./still-7.webp"; import u2 from "./still-8.webp"; import u3 from "./still-9.webp"; import u4 from "./still-10.webp"; import u5 from "./still-11.webp";
export { parts } from "./world";
/* six for wide windows, six for upright ones. Only the one that is needed is fetched */
const STILLS = [w0, w1, w2, w3, w4, w5, u0, u1, u2, u3, u4, u5], tells = () => "story" in document.documentElement.dataset;

/** The gate. The page scrolls up to it, three calls come, and then it lets you through (story.ts). A picked call plays on top (`knock`), until the page is scrolled again.
    When the page tells no story it shows the last result and nothing else. */
export default function Gate({ result, knock, still, scroll }: GateProps) {
  const world = useRef<GateWorld | null>(null), now = useRef({ result, still }), first = useRef(knock), box = useRef<HTMLDivElement>(null); now.current = { result, still };
  useEffect(() => scroll.on((p) => { const w = world.current; if (!w) return; if (tells()) w.scroll(p); else w.stay(now.current.result); }), [scroll]);
  useEffect(() => { if (knock !== first.current) { first.current = knock; world.current?.knock(now.current.result); } }, [knock]);
  /* where words are lit, no snow falls and no star stands. The same cues that light the words tell the picture when */
  useEffect(() => {
    const section = box.current!.closest("[data-place], section") as HTMLElement, read = () => { const b = section.getBoundingClientRect(), n = innerWidth <= NARROW; list.current = [...section.querySelectorAll<HTMLElement>("[data-cue]")].map((el) => { const a = el.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, cue: cueOf("control", el.dataset.cue!, n), panel: el.matches(".slab") || !!el.querySelector(".slab") }; }); world.current?.hush(list.current, tells()); };
    const ro = new ResizeObserver(read); ro.observe(section); section.querySelectorAll("[data-cue]").forEach((el) => ro.observe(el)); let dead = false; document.fonts.ready.then(() => !dead && read()); return () => { dead = true; ro.disconnect(); };
  }, []);
  const list = useRef<Words[]>([]);
  return <div ref={box} className="gate-place"><Living<GateWorld> lamp make={(c) => new GateWorld(c, now.current.still, now.current.result, tells() ? scroll.get() : null)}
    onWorld={(w) => { world.current = w; w?.hush(list.current, tells()); }}
    still={(w): Still => { const below = w.grid.h - w.eye.row, n = w.picture + (below > 110 && w.grid.w < 280 ? 6 : 0), s = stills[n], b = box.current!.style; b.setProperty("--up", w.eye.row > -s.y ? "1" : "0"); b.setProperty("--down", below > s.y + s.h ? "1" : "0"); return { src: STILLS[n], w: s.w, h: s.h, x: w.eye.x + s.x, y: w.eye.row + s.y }; }} /></div>;
}
