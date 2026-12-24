/* The first time a browser paints a new kind of thing (letters filled with light, a picture that lets the one behind it through, the menu) it has to prepare its graphics chip, and the page stands still for a tenth of a second.
   So every such thing is painted once while the page loads, so faintly that nobody can see it, and then taken away. The programs of the places are learned in the same way, one at a time, while nothing moves (world/warm.ts). */
import { useEffect, useRef, useState } from "react";
import type { Id } from "../data/story";
import { page } from "../world/scroll";
import { Warm, type Part } from "../world/warm";

const LONG = 1400;
/* in the order in which the visitor meets them */
const PLACES: [Id, () => Promise<{ parts: Part[] }>][] = [["agent", () => import("../places/Trail")], ["control", () => import("../places/Gate")], ["keep-going", () => import("../places/Valley")], ["fire", () => import("../places/Fire")], ["team", () => import("../places/Camp")], ["install", () => import("../places/Summit")]];
const stands = (id: Id) => !!document.getElementById(id)?.querySelector("[data-live]");

export function Rehearsal() {
  const [on, setOn] = useState(false), clear = useRef<HTMLCanvasElement>(null), full = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const root = document.documentElement; if (!("story" in root.dataset)) return; let end = 0, dead = false;
    /* after the first picture stands, and only if the visitor has not left the first screen */
    const begin = () => requestAnimationFrame(() => setTimeout(() => { if (dead || window.scrollY > innerHeight * .1) return; document.fonts.ready.then(() => { if (dead || !page.story) return; root.dataset.rehearse = ""; setOn(true); end = window.setTimeout(() => { delete root.dataset.rehearse; setOn(false); }, LONG); }); }));
    begin(); return () => { dead = true; clearTimeout(end); delete root.dataset.rehearse; };
  }, []);
  /* the learning goes on when the rest of the rehearsal is over: it waits for every moment of rest, on whichever part of the page that is */
  useEffect(() => {
    if (!on || !clear.current || !full.current) return; const warm = new Warm(clear.current), gl = full.current.getContext("webgl2", { alpha: false, antialias: false, depth: false }); gl?.clear(gl.COLOR_BUFFER_BIT); setTimeout(() => gl?.getExtension("WEBGL_lose_context")?.loseContext(), LONG * 2);
    (async () => { for (const [id, load] of PLACES) { if (!stands(id)) await warm.learn((await load()).parts, () => stands(id)); performance.mark(`learned ${id}`); } })().catch(() => {}).finally(() => warm.end());
  }, [on]);
  return on ? <div className="rehearsal" aria-hidden="true"><p className="sweep" style={{ ["--in" as string]: .5 }}>Light</p><p className="dim">Light</p><canvas ref={full} /><canvas ref={clear} /></div> : null;
}
